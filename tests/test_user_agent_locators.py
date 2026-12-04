import unittest
from unittest.mock import MagicMock

from backend.agents.user_agent import UserAgent
from backend.browser.browser_controller import BrowserController
from backend.constraints.human_constraints import HumanConstraints


class TestLocatorClassification(unittest.TestCase):
    def test_css_selectors_are_detected(self):
        self.assertTrue(UserAgent.is_css_selector("button[type='submit']"))
        self.assertTrue(
            UserAgent.is_css_selector("button:has-text('Confirm & Register Pass')")
        )
        self.assertTrue(UserAgent.is_css_selector("input[id='studentName']"))
        self.assertTrue(UserAgent.is_css_selector("#submitRegistrationBtn"))
        self.assertTrue(UserAgent.is_css_selector(".btn-primary"))
        self.assertTrue(UserAgent.is_css_selector("button.btn-primary"))
        self.assertTrue(UserAgent.is_css_selector("form > button"))
        self.assertTrue(UserAgent.is_css_selector("css=button[type='submit']"))

    def test_natural_language_targets_not_treated_as_css(self):
        self.assertFalse(UserAgent.is_css_selector("Confirm & Register Pass"))
        self.assertFalse(UserAgent.is_css_selector("Register"))
        self.assertFalse(UserAgent.is_css_selector("text=Register"))
        self.assertFalse(UserAgent.is_css_selector("Sign in."))
        self.assertFalse(UserAgent.is_css_selector("Dr. Smith"))
        self.assertFalse(UserAgent.is_css_selector(""))

    def test_find_click_target_routes_css_to_locator(self):
        mock_page = MagicMock()
        mock_browser = MagicMock()
        mock_browser.page = mock_page
        agent = UserAgent(None, HumanConstraints(enabled=False), mock_browser)

        for selector in [
            "button[type='submit']",
            "button:has-text('Confirm & Register Pass')",
            "input[id='studentName']",
        ]:
            mock_page.reset_mock()
            agent.find_click_target(selector)
            mock_page.locator.assert_called_once_with(selector)
            mock_page.get_by_text.assert_not_called()

    def test_find_click_target_preserves_text_and_role_locators(self):
        mock_page = MagicMock()
        mock_browser = MagicMock()
        mock_browser.page = mock_page
        agent = UserAgent(None, HumanConstraints(enabled=False), mock_browser)

        # Explicit text= prefix
        agent.find_click_target("text=Register")
        mock_page.get_by_text.assert_called_once_with("Register", exact=False)

        # Natural-language button label -> get_by_role("button", ...)
        mock_page.reset_mock()
        mock_page.get_by_role.return_value.count.return_value = 1
        agent.find_click_target("Confirm & Register Pass")
        mock_page.get_by_role.assert_called_once_with(
            "button", name="Confirm & Register Pass", exact=False
        )


class TestPlaywrightActionExecution(unittest.TestCase):
    SAMPLE_HTML = """
    <!DOCTYPE html>
    <html>
      <body>
        <form onsubmit="event.preventDefault(); document.getElementById('status').innerText='submitted:' + document.getElementById('studentName').value;">
          <label for="studentName">Name</label>
          <input id="studentName" name="name" type="text" />
          <button type="submit">Confirm &amp; Register Pass</button>
        </form>
        <div id="status">idle</div>
      </body>
    </html>
    """

    def setUp(self):
        self.browser = BrowserController()
        self.browser.open_website("about:blank")
        self.browser.page.set_content(self.SAMPLE_HTML)
        self.constraints = HumanConstraints(
            patience_budget=10, memory_limit=5, vision_limit=5, enabled=True
        )
        self.persona = {"id": "P1", "name": "First-Time User"}
        self.agent = UserAgent(self.persona, self.constraints, self.browser)

    def tearDown(self):
        self.browser.close_browser()

    def test_fill_and_click_css_submit_button(self):
        obs = self.agent.observe_website()
        self.assertEqual(len(obs["visible_buttons"]), 1)
        self.assertEqual(obs["visible_buttons"][0]["text"], "Confirm & Register Pass")

        fill_res = self.agent.execute_action(
            {"type": "fill", "target": "input[id='studentName']", "value": "Alex Morgan"}
        )
        self.assertEqual(fill_res["status"], "success")

        click_res = self.agent.execute_action(
            {"type": "click", "target": "button[type='submit']", "value": ""}
        )
        self.assertEqual(click_res["status"], "success")
        self.assertEqual(
            self.browser.page.locator("#status").inner_text(), "submitted:Alex Morgan"
        )

    def test_click_has_text_selector(self):
        self.agent.execute_action(
            {"type": "fill", "target": "input[id='studentName']", "value": "Jordan Lee"}
        )
        click_res = self.agent.execute_action(
            {
                "type": "click",
                "target": "button:has-text('Confirm & Register Pass')",
                "value": "",
            }
        )
        self.assertEqual(click_res["status"], "success")
        self.assertEqual(
            self.browser.page.locator("#status").inner_text(), "submitted:Jordan Lee"
        )

    def test_click_visible_text_and_text_prefix(self):
        res1 = self.agent.execute_action(
            {"type": "click", "target": "Confirm & Register Pass", "value": ""}
        )
        self.assertEqual(res1["status"], "success")

        res2 = self.agent.execute_action(
            {"type": "click", "target": "text=Confirm & Register Pass", "value": ""}
        )
        self.assertEqual(res2["status"], "success")

    def test_click_nonexistent_target_reports_failure(self):
        res = self.agent.execute_action(
            {"type": "click", "target": "button[type='nonexistent']", "value": ""}
        )
        self.assertEqual(res["status"], "failed")
        self.assertIn("reason", res)


if __name__ == "__main__":
    unittest.main()
