class IssueDetector:

    def detect_issues(self, observation):

        issues = []

        buttons = observation.get("visible_buttons", [])
        links = observation.get("visible_links", [])
        inputs = observation.get("visible_inputs", [])
        selects = observation.get("visible_selects", [])
        images = observation.get("visible_images", [])
        headings = observation.get("visible_headings", [])
        forms = observation.get("visible_forms", [])

        # UI001: No interactive buttons
        if not buttons:
            issues.append({
                "id": "UI001",
                "issue": "No interactive buttons found",
                "severity": "High",
                "category": "Navigation"
            })

        # UI002: No navigation links
        if not links:
            issues.append({
                "id": "UI002",
                "issue": "No navigation links found",
                "severity": "Medium",
                "category": "Navigation"
            })

        # UI003: Inputs without accessible labels
        for index, field in enumerate(inputs):

            if not field.get("has_accessible_label", False):

                issues.append({
                    "id": f"UI003_{index}",
                    "issue": "Input field has no accessible label",
                    "severity": "High",
                    "category": "Accessibility"
                })

        # UI004: Dropdown without options
        for index, dropdown in enumerate(selects):

            if not dropdown.get("options"):

                issues.append({
                    "id": f"UI004_{index}",
                    "issue": "Dropdown contains no available options",
                    "severity": "Medium",
                    "category": "Form Usability"
                })

        # UI005: Images without alternative text
        for index, image in enumerate(images):

            if not image.get("has_alt", False):

                issues.append({
                    "id": f"UI005_{index}",
                    "issue": "Image has no alternative text attribute",
                    "severity": "Medium",
                    "category": "Accessibility"
                })

        # UI006: Links without accessible names
        for index, link in enumerate(links):

            text = link.get("text", "").strip()
            aria_label = link.get("aria_label")

            if not text and not aria_label:

                issues.append({
                    "id": f"UI006_{index}",
                    "issue": "Link has no identifiable accessible name",
                    "severity": "High",
                    "category": "Navigation"
                })

        # UI007: Buttons without accessible names
        for index, button in enumerate(buttons):

            text = button.get("text", "").strip()
            aria_label = button.get("aria_label")

            if not text and not aria_label:

                issues.append({
                    "id": f"UI007_{index}",
                    "issue": "Button has no identifiable accessible name",
                    "severity": "High",
                    "category": "Accessibility"
                })

        # UI008: Forms without submit buttons
        for index, form in enumerate(forms):

            if form.get("submit_button_count", 0) == 0:

                issues.append({
                    "id": f"UI008_{index}",
                    "issue": "Form has no submit button",
                    "severity": "High",
                    "category": "Form Usability"
                })

        # UI009: Page without a main heading
        has_main_heading = any(
            heading.get("tag") == "h1"
            and heading.get("text", "").strip()
            for heading in headings
        )

        if not has_main_heading:

            issues.append({
                "id": "UI009",
                "issue": "Page has no main heading",
                "severity": "Medium",
                "category": "Content Structure"
            })

        # UI010: Empty headings
        for index, heading in enumerate(headings):

            if not heading.get("text", "").strip():

                issues.append({
                    "id": f"UI010_{index}",
                    "issue": "Heading contains no readable text",
                    "severity": "Low",
                    "category": "Content Structure"
                })

        return {
            "total_issues_detected": len(issues),
            "issues": issues
        }