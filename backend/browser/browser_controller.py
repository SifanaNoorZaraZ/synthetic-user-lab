from playwright.sync_api import sync_playwright


class BrowserController:

    def __init__(self):
        self.playwright = None
        self.browser = None
        self.page = None

    def open_website(self, url):

        self.playwright = sync_playwright().start()

        self.browser = self.playwright.chromium.launch(
            headless=True,
            args=["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"]
        )

        self.page = self.browser.new_page(
            viewport={"width": 1280, "height": 720}
        )

        self.page.goto(
            url,
            wait_until="domcontentloaded",
            timeout=30000
        )

        return self.inspect_page()

    def inspect_page(self):

        if not self.page:
            return {"error": "Browser is not open"}

        title = self.page.title()
        current_url = self.page.url

        # Inspect buttons
        buttons = self.page.locator(
            "button"
        ).evaluate_all(
            """elements => elements.map(element => ({
                text: element.innerText.trim(),
                type: element.type,
                disabled: element.disabled,
                aria_label: element.getAttribute("aria-label")
            }))"""
        )

        # Inspect links
        links = self.page.locator(
            "a"
        ).evaluate_all(
            """elements => elements.map(element => ({
                text: element.innerText.trim(),
                href: element.getAttribute("href"),
                aria_label: element.getAttribute("aria-label")
            }))"""
        )

        # Inspect input fields and accessible labels
        inputs = self.page.locator(
            "input"
        ).evaluate_all(
            """elements => elements.map(element => {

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

                return {
                    type: element.type,
                    placeholder: element.placeholder,
                    name: element.name,
                    id: id,
                    aria_label: ariaLabel,
                    aria_labelledby: ariaLabelledBy,
                    has_accessible_label: hasAccessibleLabel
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

        return {
            "url": current_url,
            "title": title,
            "buttons": buttons,
            "links": links,
            "inputs": inputs,
            "selects": selects,
            "images": images,
            "headings": headings,
            "forms": forms
        }

    def close_browser(self):

        if self.browser:
            self.browser.close()

        if self.playwright:
            self.playwright.stop()

        self.browser = None
        self.playwright = None
        self.page = None