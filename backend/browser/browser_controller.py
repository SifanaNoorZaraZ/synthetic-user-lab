from urllib.parse import urljoin, urlparse

from playwright.sync_api import sync_playwright

from backend.security.url_validator import (
    URLSecurityError,
    check_navigation_target,
    validate_public_url,
    validate_websocket_url,
)


class BrowserController:

    _DEFAULT_USER_AGENT = (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    )

    def __init__(self):
        self.playwright = None
        self.browser = None
        self.context = None
        self.page = None
        self.last_http_status = None
        self.navigation_error = None
        self.target_url = None
        self.final_url = None

    def open_website(self, url):

        initial_host = None
        initial_ips = None

        if url != "about:blank":
            url, initial_ips = validate_public_url(url)
            initial_host = (
                (urlparse(url).hostname or "").strip().lower().rstrip(".")
            )

        self.playwright = sync_playwright().start()

        self.browser = self.playwright.chromium.launch(
            headless=True,
            args=[
                "--no-sandbox",
                "--disable-setuid-sandbox",
                "--disable-dev-shm-usage",
            ],
        )

        self.context = self.browser.new_context(
            viewport={"width": 1280, "height": 720},
            user_agent=self._DEFAULT_USER_AGENT,
            locale="en-US",
            service_workers="block",
        )

        expected_ips_by_origin = {}

        if url != "about:blank" and initial_host is not None:
            initial_port = urlparse(url).port or (
                443 if url.lower().startswith("https://") else 80
            )
            expected_ips_by_origin[(initial_host, initial_port)] = initial_ips

        safe_inline_prefixes = ("data:", "blob:", "about:")

        def _guard_route(route):
            req = route.request
            req_url = req.url

            if req_url.startswith(safe_inline_prefixes):
                route.continue_()
                return

            if not req_url.startswith(("http://", "https://")):
                route.abort("blockedbyclient")
                return

            cur_url = req_url
            cur_method = req.method

            try:
                for hop in range(11):
                    parsed_cur = urlparse(cur_url)
                    cur_host = (
                        (parsed_cur.hostname or "").strip().lower().rstrip(".")
                    )
                    cur_scheme = (parsed_cur.scheme or "").lower()
                    cur_port = parsed_cur.port or (
                        443 if cur_scheme == "https" else 80
                    )

                    origin_key = (cur_host, cur_port)
                    expected = expected_ips_by_origin.get(origin_key)

                    _, resolved = check_navigation_target(
                        cur_url,
                        initial_ips=expected,
                    )

                    if origin_key not in expected_ips_by_origin:
                        expected_ips_by_origin[origin_key] = resolved

                    # Allow validated non-navigation requests through Chromium.
                    if not req.is_navigation_request() and hop == 0:
                        route.continue_()
                        return

                    if hop == 0:
                        resp = route.fetch(max_redirects=0)
                    else:
                        resp = self.context.request.fetch(
                            cur_url,
                            method=cur_method,
                            max_redirects=0,
                        )

                    location = resp.headers.get("location")

                    if 300 <= resp.status < 400 and location:
                        if hop >= 10:
                            raise URLSecurityError(
                                "Exceeded maximum safe redirect hops."
                            )

                        cur_url = urljoin(cur_url, location)

                        if resp.status in (301, 302, 303):
                            cur_method = "GET"

                        continue

                    route.fulfill(response=resp)
                    return

            except URLSecurityError:
                route.abort("blockedbyclient")
                return

            except Exception:
                route.abort("failed")
                return

        def _guard_websocket(ws_route):
            ws_url = ws_route.url

            try:
                parsed_ws = urlparse(ws_url)
                ws_host = (
                    (parsed_ws.hostname or "").strip().lower().rstrip(".")
                )
                ws_scheme = (parsed_ws.scheme or "").lower()
                ws_port = parsed_ws.port or (
                    443 if ws_scheme == "wss" else 80
                )

                ws_origin_key = (f"ws:{ws_host}", ws_port)
                expected = expected_ips_by_origin.get(ws_origin_key)

                _, resolved = validate_websocket_url(
                    ws_url,
                    initial_ips=expected,
                )

                if ws_origin_key not in expected_ips_by_origin:
                    expected_ips_by_origin[ws_origin_key] = resolved

                ws_route.connect_to_server()

            except URLSecurityError:
                ws_route.close(
                    code=1008,
                    reason="Blocked by SSRF security policy",
                )

            except Exception:
                ws_route.close(
                    code=1011,
                    reason="WebSocket connection failed security check",
                )

        self.context.route("**/*", _guard_route)
        self.context.route_web_socket("**/*", _guard_websocket)

        self.page = self.context.new_page()
        self.target_url = url
        self.navigation_error = None
        self.final_url = None

        try:
            response = self.page.goto(
                url,
                wait_until="domcontentloaded",
                timeout=30000,
            )

            self.last_http_status = response.status if response else None
            self.final_url = self.page.url

            if self.final_url and self.final_url.startswith("chrome-error://"):
                self.navigation_error = {
                    "category": "connection_failed",
                    "reason": (
                        f"Browser landed on error page ({self.final_url})"
                    ),
                    "target_url": url,
                    "final_url": self.final_url,
                }

        except Exception as exc:
            err_msg = str(exc)

            category = (
                "timeout"
                if "Timeout" in type(exc).__name__
                or "timeout" in err_msg.lower()
                else "connection_failed"
            )

            self.final_url = self.page.url if self.page else url

            self.navigation_error = {
                "category": category,
                "reason": err_msg,
                "target_url": url,
                "final_url": self.final_url,
            }

            raise

        self.last_http_status = response.status if response else None

        if url != "about:blank":
            try:
                self.page.wait_for_load_state(
                    "networkidle",
                    timeout=3500,
                )
            except Exception:
                pass

            try:
                self.page.wait_for_timeout(600)
            except Exception:
                pass

        self.final_url = self.page.url

        return self.inspect_page()

    def detect_access_gate(self, http_status=None):
        """Detect CAPTCHA, bot protection, HTTP access blocks, or login walls."""

        if not self.page:
            return {
                "blocked": False,
                "gate_type": "none",
                "http_status": http_status,
                "reason": None,
            }

        status = (
            http_status
            if http_status is not None
            else self.last_http_status
        )

        try:
            signals = self.page.evaluate(
                """() => {
                    const title = (document.title || "").toLowerCase();
                    const url = (window.location.href || "").toLowerCase();

                    const bodyText = (
                        document.body ? document.body.innerText : ""
                    ).slice(0, 3000).toLowerCase();

                    const hasCaptchaIframe = Boolean(
                        document.querySelector(
                            'iframe[src*="captcha" i], iframe[src*="recaptcha" i], iframe[src*="hcaptcha" i], iframe[src*="turnstile" i]'
                        )
                    );

                    const hasCaptchaEl = Boolean(
                        document.querySelector(
                            '#captchacharacters, [id*="captcha" i], [class*="captcha" i], [data-sitekey]'
                        )
                    );

                    const hasPasswordInput = Boolean(
                        document.querySelector('input[type="password"]')
                    );

                    const interactiveCount = document.querySelectorAll(
                        'a, button, input[type="search"], input[type="text"]'
                    ).length;

                    return {
                        title,
                        url,
                        bodyText,
                        hasCaptchaIframe,
                        hasCaptchaEl,
                        hasPasswordInput,
                        interactiveCount
                    };
                }"""
            )

        except Exception:
            signals = {}

        title = signals.get("title", "")
        url = signals.get("url", "")
        body_text = signals.get("bodyText", "")

        captcha_phrases = (
            "enter the characters you see below",
            "type the characters you see in this image",
            "verify you are human",
            "are you a human",
            "i'm not a robot",
            "security check",
            "robot check",
            "captcha",
        )

        bot_phrases = (
            "access denied",
            "attention required! | cloudflare",
            "just a moment...",
            "checking your browser before accessing",
            "unusual traffic from your computer",
            "automated access",
            "request blocked",
            "you have been blocked",
        )

        if (
            signals.get("hasCaptchaIframe")
            or signals.get("hasCaptchaEl")
            or any(
                phrase in body_text or phrase in title
                for phrase in captcha_phrases
            )
        ):
            return {
                "blocked": True,
                "gate_type": "captcha",
                "http_status": status,
                "reason": (
                    "CAPTCHA or human-verification challenge detected. "
                    "Automated bypass is prohibited."
                ),
            }

        if any(
            phrase in body_text or phrase in title
            for phrase in bot_phrases
        ):
            return {
                "blocked": True,
                "gate_type": "bot_protection",
                "http_status": status,
                "reason": (
                    "Website bot-protection or WAF challenge blocked "
                    "automated browser access."
                ),
            }

        if status in (401, 403, 429):
            return {
                "blocked": True,
                "gate_type": "http_restricted",
                "http_status": status,
                "reason": f"Website returned HTTP {status} access restriction.",
            }

        is_login_url = any(
            key in url
            for key in (
                "/ap/signin",
                "/login",
                "/signin",
                "/account/login",
            )
        )

        if (
            is_login_url
            and signals.get("hasPasswordInput")
            and signals.get("interactiveCount", 0) < 25
        ):
            return {
                "blocked": True,
                "gate_type": "login_required",
                "http_status": status,
                "reason": (
                    "Website requires user authentication/login to proceed."
                ),
            }

        return {
            "blocked": False,
            "gate_type": "none",
            "http_status": status,
            "reason": None,
        }

    def inspect_page(self):
        """Inspect the page in one DOM evaluation to reduce navigation races."""

        if not self.page:
            return {"error": "Browser is not open"}

        snapshot = None
        last_error = None

        for attempt in range(3):
            try:
                snapshot = self.page.evaluate(
                    """() => {
                        const text = el =>
                            (el.innerText || el.textContent || '').trim();

                        const buttons = Array.from(
                            document.querySelectorAll(
                                'button, input[type="submit"], [role="button"]'
                            )
                        ).slice(0, 60).map(el => ({
                            text: text(el) || el.value || '',
                            type: el.type || el.getAttribute('role') || 'button',
                            disabled: Boolean(el.disabled),
                            aria_label: el.getAttribute('aria-label'),
                            id: el.id || '',
                            data_testid: el.getAttribute('data-testid') || ''
                        }));

                        const links = Array.from(
                            document.querySelectorAll('a')
                        ).slice(0, 80).map(el => ({
                            text: text(el),
                            href: el.getAttribute('href'),
                            aria_label: el.getAttribute('aria-label')
                        }));

                        const inputs = Array.from(
                            document.querySelectorAll(
                                'input:not([type="hidden"]), textarea'
                            )
                        ).slice(0, 40).map(el => {
                            const id = el.id;

                            const explicitLabel = id
                                ? document.querySelector(
                                    'label[for="' + CSS.escape(id) + '"]'
                                )
                                : null;

                            const wrappingLabel = el.closest('label');
                            const ariaLabel = el.getAttribute('aria-label');
                            const ariaLabelledBy =
                                el.getAttribute('aria-labelledby');

                            const selectorHint = id
                                ? `#${id}`
                                : el.name
                                ? `${el.tagName.toLowerCase()}[name='${el.name}']`
                                : el.placeholder
                                ? `${el.tagName.toLowerCase()}[placeholder='${el.placeholder}']`
                                : el.tagName.toLowerCase();

                            return {
                                type: el.type || el.tagName.toLowerCase(),
                                placeholder: el.placeholder || '',
                                name: el.name || '',
                                id: id || '',
                                aria_label: ariaLabel,
                                aria_labelledby: ariaLabelledBy,
                                has_accessible_label: Boolean(
                                    explicitLabel ||
                                    wrappingLabel ||
                                    ariaLabel ||
                                    ariaLabelledBy
                                ),
                                selector_hint: selectorHint
                            };
                        });

                        const selects = Array.from(
                            document.querySelectorAll('select')
                        ).map(el => ({
                            name: el.name,
                            id: el.id,
                            options: Array.from(el.options).map(option => ({
                                text: option.text,
                                value: option.value
                            }))
                        }));

                        const images = Array.from(
                            document.querySelectorAll('img')
                        ).map(el => ({
                            src: el.getAttribute('src'),
                            alt: el.getAttribute('alt'),
                            has_alt: el.hasAttribute('alt')
                        }));

                        const headings = Array.from(
                            document.querySelectorAll(
                                'h1, h2, h3, h4, h5, h6'
                            )
                        ).map(el => ({
                            tag: el.tagName.toLowerCase(),
                            text: text(el)
                        }));

                        const forms = Array.from(
                            document.querySelectorAll('form')
                        ).map(form => ({
                            action: form.getAttribute('action'),
                            method: form.getAttribute('method'),
                            input_count: form.querySelectorAll('input').length,
                            select_count: form.querySelectorAll('select').length,
                            submit_button_count: form.querySelectorAll(
                                'button[type="submit"], input[type="submit"]'
                            ).length
                        }));

                        const bodyText = document.body
                            ? (document.body.innerText || '').trim()
                            : '';

                        return {
                            url: window.location.href,
                            title: document.title || '',
                            buttons,
                            links,
                            inputs,
                            selects,
                            images,
                            headings,
                            paragraphs: Array.from(
                                document.querySelectorAll('p')
                            ).map(text).filter(Boolean),
                            visible_text: bodyText.slice(0, 4000),
                            forms
                        };
                    }"""
                )

                break

            except Exception as exc:
                last_error = str(exc)

                if attempt < 2:
                    try:
                        self.page.wait_for_load_state(
                            "domcontentloaded",
                            timeout=5000,
                        )
                    except Exception:
                        pass

                    try:
                        self.page.wait_for_timeout(500)
                    except Exception:
                        pass

        if snapshot is None:
            return {
                "url": self.page.url if self.page else "",
                "title": "",
                "access_gate": {
                    "blocked": False,
                    "gate_type": "none",
                    "http_status": self.last_http_status,
                    "reason": None,
                },
                "buttons": [],
                "links": [],
                "inputs": [],
                "selects": [],
                "images": [],
                "headings": [],
                "paragraphs": [],
                "visible_text": "",
                "forms": [],
                "inspection_error": last_error,
            }

        try:
            access_gate = self.detect_access_gate()
        except Exception:
            access_gate = {
                "blocked": False,
                "gate_type": "none",
                "http_status": self.last_http_status,
                "reason": None,
            }

        self.final_url = snapshot.get("url") or self.final_url

        return {
            **snapshot,
            "access_gate": access_gate,
        }

    def extract_page_content(self):
        """Safely extract visible DOM text, headings, and paragraphs."""

        if not self.page:
            return {
                "url": self.final_url or self.target_url or "",
                "title": "",
                "headings": [],
                "paragraphs": [],
                "visible_text": "",
                "extraction_error": "No active browser page",
            }

        try:
            data = self.page.evaluate(
                """() => {
                    const headings = Array.from(
                        document.querySelectorAll('h1, h2, h3')
                    )
                    .map(el => (
                        el.innerText || el.textContent || ''
                    ).trim())
                    .filter(Boolean);

                    const paragraphs = Array.from(
                        document.querySelectorAll('p')
                    )
                    .map(el => (
                        el.innerText || el.textContent || ''
                    ).trim())
                    .filter(Boolean);

                    const visible_text = document.body
                        ? (
                            document.body.innerText ||
                            document.body.textContent ||
                            ''
                        ).trim()
                        : '';

                    return {
                        url: window.location.href || '',
                        title: document.title || '',
                        headings,
                        paragraphs,
                        visible_text: visible_text.slice(0, 4000)
                    };
                }"""
            )

            data["extraction_error"] = None
            self.final_url = data.get("url") or self.final_url

            return data

        except Exception as exc:
            return {
                "url": self.page.url if self.page else "",
                "title": "",
                "headings": [],
                "paragraphs": [],
                "visible_text": "",
                "extraction_error": str(exc),
            }

    def close_browser(self):

        if self.context:
            try:
                self.context.close()
            except Exception:
                pass

        if self.browser:
            try:
                self.browser.close()
            except Exception:
                pass

        if self.playwright:
            try:
                self.playwright.stop()
            except Exception:
                pass

        self.context = None
        self.browser = None
        self.playwright = None
        self.page = None