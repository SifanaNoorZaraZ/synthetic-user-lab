class UserAgent:

    def __init__(self, persona, constraints, browser):

        self.persona = persona
        self.constraints = constraints
        self.browser = browser

        self.action_history = []
        self.observation_history = []

    def observe_website(self):

        observation = self.browser.inspect_page()

        result = {
            "title": observation.get("title"),
            "url": observation.get("url"),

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

    def find_click_target(self, target):

        page = self.browser.page

        if target.startswith("text="):

            text = target.replace("text=", "", 1)

            return page.get_by_text(
                text,
                exact=False
            ).first

        button = page.get_by_role(
            "button",
            name=target,
            exact=False
        )

        if button.count() > 0:
            return button.first

        link = page.get_by_role(
            "link",
            name=target,
            exact=False
        )

        if link.count() > 0:
            return link.first

        return page.get_by_text(
            target,
            exact=False
        ).first

    def execute_action(self, action):

        if not self.constraints.record_action():

            return {
                "status": "stopped",
                "reason": "Patience budget exhausted"
            }

        action_type = action.get("type")
        target = action.get("target", "")

        try:

            if action_type == "click":

                element = self.find_click_target(target)
                element.click(timeout=5000)

            elif action_type == "fill":

                self.browser.page.locator(
                    target
                ).first.fill(
                    action.get("value", ""),
                    timeout=5000
                )

            elif action_type == "scroll":

                self.browser.page.mouse.wheel(0, 500)

            elif action_type == "select":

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

            action = brain.decide_next_action(
                persona=self.persona,
                observation=observation,
                action_history=self.action_history,
                task=task
            )

            decisions.append(action)

            print(f"AI Decision: {action}")

            if action.get("type") == "stop":
                break

            result = self.execute_action(action)

            print(f"Action Result: {result}")

            if result.get("status") == "stopped":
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
                if action["status"] == "failed"
            ),

            "action_history": self.action_history,
            "observations": self.observation_history,
            "constraint_status": self.constraints.get_status()
        }