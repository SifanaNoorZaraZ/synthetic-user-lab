import os
import json
import time

from google import genai
from google.genai import types
from dotenv import load_dotenv


load_dotenv()
os.environ.pop("GOOGLE_API_KEY", None)


class LLMBrain:

    def __init__(self):

        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise ValueError(
                "GEMINI_API_KEY not found in .env file"
            )

        self.client = genai.Client(api_key=api_key)

        configured_model = (os.getenv("GEMINI_MODEL") or "").strip()
        deprecated_models = {
            "gemini-2.5-flash",
            "gemini-2.5-flash-lite",
            "gemini-2.0-flash",
        }
        primary_model = (
            "gemini-3.5-flash-lite"
            if not configured_model or configured_model in deprecated_models
            else configured_model
        )

        self.models = list(dict.fromkeys([
            primary_model,
            "gemini-3.5-flash-lite",
            "gemini-3.5-flash",
            "gemini-3.1-flash-lite",
        ]))

    def generate_response(self, prompt):

        last_error = None

        for model in self.models:

            for attempt in range(2):

                try:

                    print(f"Trying model: {model}")

                    response = self.client.models.generate_content(
                        model=model,
                        contents=prompt,
                        config=types.GenerateContentConfig(
                            response_mime_type="application/json",
                            temperature=0.2
                        )
                    )

                    print(f"Success with model: {model}")

                    return response.text

                except Exception as error:

                    last_error = error

                    print(
                        f"Attempt {attempt + 1} failed: {error}"
                    )

                    time.sleep(3)

        raise RuntimeError(
            f"All Gemini models failed. Last error: {last_error}"
        )

    def decide_next_action(
        self,
        persona,
        observation,
        action_history,
        task=""
    ):

        if persona is None:

            persona_section = """
PERSONA CONFIGURATION:
No persona is assigned.
Behave as a neutral general website user.
Do not simulate any specific age group,
experience level or behavioural characteristic.
"""

            persona_rule = (
                "Follow neutral general-user behaviour."
            )

        else:

            persona_section = f"""
USER PERSONA:
{json.dumps(persona, indent=2)}
"""

            persona_rule = (
                "Behave according to the assigned persona."
            )

        prompt = f"""
You are an AI agent simulating a human website user.

{persona_section}

USER TASK:
{task}

CURRENT WEBSITE OBSERVATION:
{json.dumps(observation, indent=2)}

PREVIOUS ACTIONS:
{json.dumps(action_history, indent=2)}

YOUR OBJECTIVE:
Complete the user's task by interacting with the website.

BEHAVIOURAL RULES:

1. {persona_rule}
2. Follow the user's task.
3. Use only elements available in the observation.
4. Never invent buttons, links or input fields.
5. Choose only click, fill, press_key, scroll, select or stop.
6. For click, use a visible label (e.g. text=Register) or a valid selector from the observation.
7. For fill, use a visible input selector_hint or CSS selector (e.g. #twotabsearchtextbox or input[name='q']).
8. For press_key, use value="Enter" to submit search bars when no submit button is obvious.
9. For select, use a visible select element selector.
10. The select action value must match an available option.
11. SAFETY: Never click Buy Now, Checkout, Place Order, Pay, Book Now, Sign In, Log In, or Delete Account.
12. SAFETY: Never enter real credentials, passwords, payment details, or personal information.
13. SAFETY: If the page shows a CAPTCHA, login wall, or access block, immediately return stop.
14. Avoid repeating actions that already failed.
15. If an action fails, reconsider the next action.
16. If the task is completed (e.g. search results, filter applied, or product details viewed), return stop.
17. Do not invent successful task completion.

RETURN ONLY VALID JSON.

For clicking:

{{
    "type": "click",
    "target": "text=Register",
    "value": "",
    "reason": "Reason for clicking"
}}

For filling:

{{
    "type": "fill",
    "target": "input[placeholder='Enter your name']",
    "value": "Test User",
    "reason": "Reason for filling"
}}

For selecting:

{{
    "type": "select",
    "target": "select",
    "value": "AI Innovation Summit",
    "reason": "Reason for selecting"
}}

For scrolling:

{{
    "type": "scroll",
    "target": "",
    "value": "",
    "reason": "Reason for scrolling"
}}

For stopping:

{{
    "type": "stop",
    "target": "",
    "value": "",
    "reason": "Reason for stopping"
}}
"""

        response_text = self.generate_response(prompt)

        # Models occasionally wrap JSON in Markdown fences or return a JSON
        # array instead of the required single action object. Normalize the
        # harmless formatting, then validate before the agent uses the action.
        if not isinstance(response_text, str) or not response_text.strip():
            raise ValueError("Gemini returned an empty action response")

        cleaned = response_text.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.removeprefix("```json").removeprefix("```").strip()
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3].strip()

        try:
            action = json.loads(cleaned)
        except json.JSONDecodeError as exc:
            raise ValueError("Gemini returned invalid JSON for the next action") from exc

        if not isinstance(action, dict):
            raise ValueError("Gemini action response must be a JSON object")

        allowed_actions = {"click", "fill", "press_key", "scroll", "select", "stop"}
        action_type = action.get("type")
        if not isinstance(action_type, str) or action_type not in allowed_actions:
            raise ValueError("Gemini returned an unsupported action type")

        for field in ("target", "value", "reason"):
            value = action.get(field, "")
            if value is None:
                value = ""
            if not isinstance(value, str):
                value = str(value)
            action[field] = value

        if action_type in {"click", "fill", "select"} and not action["target"].strip():
            raise ValueError(f"Gemini returned a {action_type} action without a target")

        return action
