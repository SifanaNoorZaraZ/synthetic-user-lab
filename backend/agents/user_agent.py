import re


class UserAgent:

    _CSS_PSEUDO_MARKERS = (
        ":has-text(",
        ":text(",
        ":text-is(",
        ":has(",
        ":is(",
        ":where(",
        ":not(",
        ":nth-match(",
        ":nth-child(",
        ":first-child",
        ":last-child",
        ":visible",
        ":enabled",
        ":disabled",
        ":checked",
    )
    _PLAYWRIGHT_PREFIXES = ("css=", "xpath=", "id=", "data-testid=", "role=")
    _BARE_HTML_TAGS = {"button", "a", "input", "select", "textarea", "form", "label"}
    _UNSAFE_COMMITMENT_PATTERNS = (
        r"\bbuy\s+now\b",
        r"\bplace\s+(?:your\s+)?order\b",
        r"\bpay\s+now\b",
        r"\bmake\s+payment\b",
        r"\bcomplete\s+(?:purchase|payment|order)\b",
        r"\bproceed\s+to\s+checkout\b",
        r"\bcheckout\b",
        r"\bconfirm\s+(?:order|booking|payment)\b",
        r"\bbook\s+now\b",
        r"\breserve\s+table\b",
        r"\bdelete\s+account\b",
        r"\bdeactivate\s+account\b",
        r"\bclose\s+account\b",
        r"\bchange\s+password\b",
        r"\bsign\s*in\b",
        r"\blog\s*in\b",
        r"\blogin\b",
        r"\bauthenticate\b",
        r"\bverify\s+otp\b",
    )
    _UNSAFE_INPUT_PATTERNS = (
        r"password",
        r"passcode",
        r"cvv",
        r"card\s*number",
        r"credit\s*card",
        r"debit\s*card",
        r"\botp\b",
    )

    def __init__(self, persona, constraints, browser):

        self.persona = persona
        self.constraints = constraints
        self.browser = browser

        self.action_history = []
        self.observation_history = []
        self.access_status = {"blocked": False, "gate_type": "none", "reason": None}
        self.safety_blocks = []
        self.stopped_reason = None
        self.stop_reason_detail = None

    def observe_website(self):

        observation = self.browser.inspect_page()
        page_content = (
            self.browser.extract_page_content()
            if hasattr(self.browser, "extract_page_content")
            else {}
        )
        access_gate = observation.get(
            "access_gate",
            {"blocked": False, "gate_type": "none", "reason": None},
        )
        if access_gate.get("blocked") and not self.access_status.get("blocked"):
            self.access_status = access_gate

        result = {
            "title": observation.get("title") or page_content.get("title"),
            "url": observation.get("url") or page_content.get("url"),
            "headings": observation.get("headings") or page_content.get("headings", []),
            "paragraphs": page_content.get("paragraphs", []),
            "visible_text": page_content.get("visible_text", ""),
            "access_gate": access_gate,

            "visible_buttons": self.constraints.limit_vision(
                observation.get("buttons", [])
            ),

            "visible_links": self.constraints.limit_vision(
                observation.get("links", [])
            ),

            "visible_inputs": self.constraints.limit_vision(
                observation.get("inputs", [])
            ),

            "visible_selects": self.constraints.limit_vision(
                observation.get("selects", [])
            )
        }

        self.observation_history.append(result)
        self.constraints.remember(result)

        return result

    @classmethod
    def is_css_selector(cls, target):
        """Distinguish CSS/Playwright selectors from natural-language text targets."""
        if not isinstance(target, str):
            return False

        t = target.strip()
        if not t or t.startswith("text="):
            return False

        if t.startswith(cls._PLAYWRIGHT_PREFIXES):
            return True

        if t in cls._BARE_HTML_TAGS:
            return True

        # Attribute selectors: button[type='submit'], input[id='studentName']
        if "[" in t and "]" in t:
            return True

        # Playwright / CSS pseudo-selectors: button:has-text('Confirm & Register Pass')
        if any(marker in t for marker in cls._CSS_PSEUDO_MARKERS):
            return True

        # ID or class selectors: #submitBtn, .btn-primary, button#submit, button.btn-primary
        if re.match(r"^(?:[a-zA-Z][\w-]*)?[#.][a-zA-Z_-][\w-]*", t):
            return True

        # Explicit CSS combinators: form > button, div + button, label ~ input
        if re.search(r"\s[>+~]\s", t):
            return True

        return False

    def find_click_target(self, target):

        if not target or not str(target).strip():
            raise ValueError("Click target cannot be empty")

        page = self.browser.page
        clean_target = target.strip()

        if clean_target.startswith("text="):
            text = clean_target.replace("text=", "", 1)
            return page.get_by_text(
                text,
                exact=False
            ).first

        if self.is_css_selector(clean_target):
            return page.locator(clean_target).first

        button = page.get_by_role(
            "button",
            name=clean_target,
            exact=False
        )

        if button.count() > 0:
            return button.first

        link = page.get_by_role(
            "link",
            name=clean_target,
            exact=False
        )

        if link.count() > 0:
            return link.first

        return page.get_by_text(
            clean_target,
            exact=False
        ).first

    @classmethod
    def check_action_safety(cls, action):
        """
        Block actions that would create real-world financial/booking commitments,
        modify/delete accounts, or submit authentication credentials.
        Returns (allowed: bool, reason: str | None).
        """
        if not isinstance(action, dict):
            return False, "Invalid action payload."

        action_type = (action.get("type") or "").strip().lower()
        target = str(action.get("target") or "")
        value = str(action.get("value") or "")
        reason = str(action.get("reason") or "")

        if action_type in {"scroll", "stop"}:
            return True, None

        combined = f"{target} {reason}".lower()
        for pattern in cls._UNSAFE_COMMITMENT_PATTERNS:
            if re.search(pattern, combined, re.IGNORECASE):
                return (
                    False,
                    f"Safety policy blocked '{action_type}' on '{target}': real-world purchases, payments, bookings, and login/account actions are not permitted.",
                )

        if action_type == "fill":
            fill_context = f"{target} {value} {reason}".lower()
            for pattern in cls._UNSAFE_INPUT_PATTERNS:
                if re.search(pattern, fill_context, re.IGNORECASE):
                    return (
                        False,
                        f"Safety policy blocked entering sensitive or authentication data into '{target}'.",
                    )

        return True, None

    def execute_action(self, action):

        if not self.constraints.record_action():

            self.stopped_reason = "patience_exhausted"
            return {
                "status": "stopped",
                "reason": "Patience budget exhausted"
            }

        allowed, safety_reason = self.check_action_safety(action)
        if not allowed:
            blocked_result = {
                "action": action,
                "status": "blocked_safety",
                "reason": safety_reason,
                "current_url": self.browser.page.url if self.browser.page else "",
            }
            self.safety_blocks.append(blocked_result)
            self.action_history.append(blocked_result)
            self.stopped_reason = "safety_guardrail"
            return blocked_result

        action_type = action.get("type")
        target = action.get("target", "")

        try:

            if action_type == "click":

                element = self.find_click_target(target)
                element.click(timeout=5000)

            elif action_type == "fill":

                if not target or not str(target).strip():
                    raise ValueError("Fill target cannot be empty")
                self.browser.page.locator(
                    target
                ).first.fill(
                    action.get("value", ""),
                    timeout=5000
                )

            elif action_type == "press_key":

                key = action.get("value") or "Enter"
                if target and str(target).strip():
                    self.browser.page.locator(target).first.press(key, timeout=5000)
                else:
                    self.browser.page.keyboard.press(key)

            elif action_type == "scroll":

                self.browser.page.mouse.wheel(0, 500)

            elif action_type == "select":

                if not target or not str(target).strip():
                    raise ValueError("Select target cannot be empty")
                self.browser.page.locator(
                    target
                ).first.select_option(
                    label=action.get("value", ""),
                    timeout=5000
                )

            else:

                return {
                    "status": "failed",
                    "reason": "Unsupported action type"
                }

            result = {
                "action": action,
                "status": "success",
                "current_url": self.browser.page.url
            }

        except Exception as error:

            result = {
                "action": action,
                "status": "failed",
                "reason": str(error)
            }

        self.action_history.append(result)

        return result

    def run_autonomously(self, brain, task, max_steps=10):

        decisions = []

        for step in range(max_steps):

            print(f"Agent Step: {step + 1}")

            observation = self.observe_website()

            access_gate = observation.get("access_gate", {})
            if access_gate.get("blocked"):
                self.access_status = access_gate
                self.stopped_reason = f"access_blocked:{access_gate.get('gate_type', 'restricted')}"
                print(f"Access gate detected: {access_gate}")
                break

            try:
                action = brain.decide_next_action(
                    persona=self.persona,
                    observation=observation,
                    action_history=self.action_history,
                    task=task
                )
            except Exception as error:
                self.stopped_reason = "agent_error"
                self.stop_reason_detail = f"Agent could not produce a valid action: {error}"
                self.action_history.append({
                    "action": {"type": "invalid"},
                    "status": "failed",
                    "reason": self.stop_reason_detail,
                    "current_url": self.browser.page.url if self.browser.page else "",
                })
                break

            if not isinstance(action, dict):
                self.stopped_reason = "agent_error"
                self.stop_reason_detail = "Agent returned an invalid action payload."
                self.action_history.append({
                    "action": {"type": "invalid"},
                    "status": "failed",
                    "reason": self.stop_reason_detail,
                })
                break

            decisions.append(action)
            print(f"AI Decision: {action}")

            if action.get("type") == "stop":
                self.stopped_reason = self.stopped_reason or "agent_stopped"
                self.stop_reason_detail = action.get("reason", "")
                break

            result = self.execute_action(action)

            print(f"Action Result: {result}")

            # Detect post-action navigation to browser error pages (e.g. chrome-error://)
            current_url = getattr(getattr(self.browser, "page", None), "url", "") or ""
            if current_url.startswith("chrome-error://"):
                self.browser.navigation_error = {
                    "category": "connection_failed",
                    "reason": f"Post-action navigation landed on error page ({current_url})",
                    "target_url": getattr(self.browser, "target_url", current_url),
                    "final_url": current_url,
                }
                self.stopped_reason = "navigation_error"
                break

            if result.get("status") in ("stopped", "blocked_safety"):
                break

            # Detect repeated identical actions making no progress (e.g. interstitial loops)
            if len(self.action_history) >= 2:
                prev_act = self.action_history[-2].get("action", {})
                curr_act = self.action_history[-1].get("action", {})
                if (
                    prev_act.get("type") == curr_act.get("type")
                    and prev_act.get("target") == curr_act.get("target")
                    and prev_act.get("value") == curr_act.get("value")
                ):
                    self.stopped_reason = "repeated_action_no_progress"
                    break

        return {
            "persona": self.persona,
            "task": task,
            "total_decisions": len(decisions),
            "decisions": decisions,
            "session_report": self.get_session_report()
        }

    def get_session_report(self):

        return {
            "persona": self.persona,
            "total_actions": len(self.action_history),

            "successful_actions": sum(
                1 for action in self.action_history
                if action["status"] == "success"
            ),

            "failed_actions": sum(
                1 for action in self.action_history
                if action["status"] in ("failed", "blocked_safety")
            ),

            "access_status": self.access_status,
            "navigation_error": getattr(self.browser, "navigation_error", None),
            "final_url": (
                self.browser.page.url
                if getattr(self.browser, "page", None)
                else getattr(self.browser, "final_url", None)
            ),
            "safety_blocks": self.safety_blocks,
            "stopped_reason": self.stopped_reason,
            "stop_reason_detail": getattr(self, "stop_reason_detail", None),
            "action_history": self.action_history,
            "observations": self.observation_history,
            "constraint_status": self.constraints.get_status()
        }