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

    def open_website(self, url):

        initial_host = None
        initial_ips = None
        if url != "about:blank":
            url, initial_ips = validate_public_url(url)
            initial_host = (urlparse(url).hostname or "").strip().lower().rstrip(".")

        self.playwright = sync_playwright().start()

        self.browser = self.playwright.chromium.launch(
            headless=True,
            args=["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"]
        )

        self.context = self.browser.new_context(
            viewport={"width": 1280, "height": 720},
            user_agent=self._DEFAULT_USER_AGENT,
            locale="en-US",
            service_workers="block",
        )

        expected_ips_by_origin = {}
        if url != "about:blank" and initial_host is not None:
            initial_port = urlparse(url).port or (443 if url.lower().startswith("https://") else 80)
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
                    cur_host = (parsed_cur.hostname or "").strip().lower().rstrip(".")
                    cur_scheme = (parsed_cur.scheme or "").lower()
                    cur_port = parsed_cur.port or (443 if cur_scheme == "https" else 80)
                    origin_key = (cur_host, cur_port)

                    expected = expected_ips_by_origin.get(origin_key)
                    _, resolved = check_navigation_target(cur_url, initial_ips=expected)
                    if origin_key not in expected_ips_by_origin:
                        expected_ips_by_origin[origin_key] = resolved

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
                            raise URLSecurityError("Exceeded maximum safe redirect hops.")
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
                ws_host = (parsed_ws.hostname or "").strip().lower().rstrip(".")
                ws_scheme = (parsed_ws.scheme or "").lower()
                ws_port = parsed_ws.port or (443 if ws_scheme == "wss" else 80)
                ws_origin_key = (f"ws:{ws_host}", ws_port)

                expected = expected_ips_by_origin.get(ws_origin_key)
                _, resolved = validate_websocket_url(ws_url, initial_ips=expected)
                if ws_origin_key not in expected_ips_by_origin:
                    expected_ips_by_origin[ws_origin_key] = resolved
                ws_route.connect_to_server()
            except URLSecurityError:
                ws_route.close(code=1008, reason="Blocked by SSRF security policy")
            except Exception:
                ws_route.close(code=1011, reason="WebSocket connection failed security check")

        self.context.route("**/*", _guard_route)
        self.context.route_web_socket("**/*", _guard_websocket)

        self.page = self.context.new_page()

        response = self.page.goto(
            url,
            wait_until="domcontentloaded",
            timeout=30000
        )

        self.last_http_status = response.status if response else None

        if url != "about:blank":
            try:
                self.page.wait_for_load_state("networkidle", timeout=3500)
            except Exception:
                # Many commercial SPAs keep analytics connections open; continue safely
                pass
            self.page.wait_for_timeout(600)

        return self.inspect_page()

    def detect_access_gate(self, http_status=None):
        """Detect CAPTCHA, bot protection, HTTP access blocks, or dedicated login walls."""
        if not self.page:
            return {"blocked": False, "gate_type": "none", "http_status": http_status, "reason": None}

        status = http_status if http_status is not None else self.last_http_status

        try:
            signals = self.page.evaluate(
                """() => {
                    const title = (document.title || "").toLowerCase();
                    const url = (window.location.href || "").toLowerCase();
                    const bodyText = (document.body ? document.body.innerText : "").slice(0, 3000).toLowerCase();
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
                    const hasPasswordInput = Boolean(document.querySelector('input[type="password"]'));
                    const interactiveCount = document.querySelectorAll('a, button, input[type="search"], input[type="text"]').length;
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
            or any(p in body_text or p in title for p in captcha_phrases)
        ):
            return {
                "blocked": True,
                "gate_type": "captcha",
                "http_status": status,
                "reason": "CAPTCHA or human-verification challenge detected. Automated bypass is prohibited.",
            }

        if any(p in body_text or p in title for p in bot_phrases):
            return {
                "blocked": True,
                "gate_type": "bot_protection",
                "http_status": status,
                "reason": "Website bot-protection or WAF challenge blocked automated browser access.",
            }

        if status in (401, 403, 429):
            return {
                "blocked": True,
                "gate_type": "http_restricted",
                "http_status": status,
                "reason": f"Website returned HTTP {status} access restriction.",
            }

        is_login_url = any(k in url for k in ("/ap/signin", "/login", "/signin", "/account/login"))
        if is_login_url and signals.get("hasPasswordInput") and signals.get("interactiveCount", 0) < 25:
            return {
                "blocked": True,
                "gate_type": "login_required",
                "http_status": status,
                "reason": "Website requires user authentication/login to proceed.",
            }

        return {
            "blocked": False,
            "gate_type": "none",
            "http_status": status,
            "reason": None,
        }

    def inspect_page(self):

        if not self.page:
            return {"error": "Browser is not open"}

        title = self.page.title()
        current_url = self.page.url

        # Inspect buttons (native buttons, submit inputs, and ARIA button roles)
        buttons = self.page.locator(
            'button, input[type="submit"], [role="button"]'
        ).evaluate_all(
            """elements => elements.slice(0, 60).map(element => ({
                text: (element.innerText || element.value || "").trim(),
                type: element.type || element.getAttribute("role") || "button",
                disabled: Boolean(element.disabled),
                aria_label: element.getAttribute("aria-label"),
                id: element.id || "",
                data_testid: element.getAttribute("data-testid") || ""
            }))"""
        )

        # Inspect links
        links = self.page.locator(
            "a"
        ).evaluate_all(
            """elements => elements.slice(0, 80).map(element => ({
                text: (element.innerText || "").trim(),
                href: element.getAttribute("href"),
                aria_label: element.getAttribute("aria-label")
            }))"""
        )

        # Inspect input fields and accessible labels
        inputs = self.page.locator(
            'input:not([type="hidden"]), textarea'
        ).evaluate_all(
            """elements => elements.slice(0, 40).map(element => {

                const id = element.id;

                const explicitLabel = id
                    ? document.querySelector(
                        'label[for="' + CSS.escape(id) + '"]'
                    )
                    : null;

                const wrappingLabel = element.closest("label");

                const ariaLabel = element.getAttribute("aria-label");

                const ariaLabelledBy = element.getAttribute(
                    "aria-labelledby"
                );

                const hasAccessibleLabel = Boolean(
                    explicitLabel ||
                    wrappingLabel ||
                    ariaLabel ||
                    ariaLabelledBy
                );

                const selectorHint = id
                    ? `#${id}`
                    : element.name
                    ? `${element.tagName.toLowerCase()}[name='${element.name}']`
                    : element.placeholder
                    ? `${element.tagName.toLowerCase()}[placeholder='${element.placeholder}']`
                    : element.tagName.toLowerCase();

                return {
                    type: element.type || element.tagName.toLowerCase(),
                    placeholder: element.placeholder || "",
                    name: element.name || "",
                    id: id || "",
                    aria_label: ariaLabel,
                    aria_labelledby: ariaLabelledBy,
                    has_accessible_label: hasAccessibleLabel,
                    selector_hint: selectorHint
                };
            })"""
        )

        # Inspect dropdowns
        selects = self.page.locator(
            "select"
        ).evaluate_all(
            """elements => elements.map(element => ({
                name: element.name,
                id: element.id,
                options: Array.from(element.options).map(option => ({
                    text: option.text,
                    value: option.value
                }))
            }))"""
        )

        # Inspect images
        images = self.page.locator(
            "img"
        ).evaluate_all(
            """elements => elements.map(element => ({
                src: element.getAttribute("src"),
                alt: element.getAttribute("alt"),
                has_alt: element.hasAttribute("alt")
            }))"""
        )

        # Inspect page headings
        headings = self.page.locator(
            "h1, h2, h3, h4, h5, h6"
        ).evaluate_all(
            """elements => elements.map(element => ({
                tag: element.tagName.toLowerCase(),
                text: element.innerText.trim()
            }))"""
        )

        # Inspect forms
        forms = self.page.locator(
            "form"
        ).evaluate_all(
            """elements => elements.map(form => ({
                action: form.getAttribute("action"),
                method: form.getAttribute("method"),
                input_count: form.querySelectorAll("input").length,
                select_count: form.querySelectorAll("select").length,
                submit_button_count:
                    form.querySelectorAll(
                        'button[type="submit"], input[type="submit"]'
                    ).length
            }))"""
        )

        access_gate = self.detect_access_gate()

        return {
            "url": current_url,
            "title": title,
            "access_gate": access_gate,
            "buttons": buttons,
            "links": links,
            "inputs": inputs,
            "selects": selects,
            "images": images,
            "headings": headings,
            "forms": forms
        }

    def close_browser(self):

        if self.context:
            self.context.close()

        if self.browser:
            self.browser.close()

        if self.playwright:
            self.playwright.stop()

        self.context = None
        self.browser = None
        self.playwright = None
        self.page = None