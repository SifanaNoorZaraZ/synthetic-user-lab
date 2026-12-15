import unittest

from backend.evaluation.evaluator import Evaluator


class TestEvaluatorClassification(unittest.TestCase):
    def setUp(self):
        self.evaluator = Evaluator()

    def test_stop_action_alone_without_evidence_is_unverified(self):
        report = {
            "action_history": [
                {"action": {"type": "stop"}, "status": "success"},
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "unverified")
        self.assertFalse(res["task_completed"])

    def test_example_com_info_retrieval_with_dom_evidence_is_completed(self):
        report = {
            "action_history": [
                {"action": {"type": "stop"}, "status": "success"},
            ],
            "observations": [
                {
                    "url": "https://example.com/",
                    "title": "Example Domain",
                    "headings": ["Example Domain"],
                }
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "completed")
        self.assertTrue(res["task_completed"])

    def test_unrelated_click_after_fill_is_incomplete(self):
        report = {
            "action_history": [
                {"action": {"type": "fill", "target": "#studentName", "value": "Test User"}, "status": "success"},
                {"action": {"type": "click", "target": "Privacy Policy"}, "status": "success"},
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "incomplete")
        self.assertFalse(res["task_completed"])
        self.assertIsNotNone(res["evidence"])
        self.assertEqual(res["evidence"]["title"], "Example Domain")

    def test_user_agent_observe_calls_extract_page_content_and_completes_without_headings(self):
        from unittest.mock import MagicMock
        from backend.agents.user_agent import UserAgent
        from backend.constraints.human_constraints import HumanConstraints

        mock_browser = MagicMock()
        mock_browser.inspect_page.return_value = {
            "url": "https://example.com/",
            "title": "Example Domain",
            "headings": [],
            "buttons": [],
            "links": [],
            "inputs": [],
            "selects": [],
            "access_gate": {"blocked": False, "gate_type": "none", "reason": None},
        }
        mock_browser.extract_page_content.return_value = {
            "url": "https://example.com/",
            "title": "Example Domain",
            "headings": [],
            "paragraphs": ["This domain is for use in documentation examples."],
            "visible_text": "This domain is for use in documentation examples.",
            "extraction_error": None,
        }
        mock_browser.navigation_error = None
        mock_browser.final_url = "https://example.com/"

        persona = {"id": "P1", "name": "First-Time User"}
        agent = UserAgent(persona=persona, browser=mock_browser, constraints=HumanConstraints(patience_budget=10))
        obs = agent.observe_website()
        mock_browser.extract_page_content.assert_called_once()
        self.assertEqual(obs["paragraphs"], ["This domain is for use in documentation examples."])
        self.assertIn("documentation examples", obs["visible_text"])

        res = self.evaluator.evaluate_session(agent.get_session_report())
        self.assertEqual(res["outcome_status"], "completed")
        self.assertTrue(res["task_completed"])

    def test_navigation_error_is_failed_with_zero_success(self):
        report = {
            "action_history": [
                {"action": {"type": "stop"}, "status": "success"},
            ],
            "navigation_error": {
                "category": "connection_failed",
                "reason": "Browser landed on error page (chrome-error://chromewebdata/)",
                "target_url": "https://example.com",
                "final_url": "chrome-error://chromewebdata/",
            },
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "failed")
        self.assertFalse(res["task_completed"])

    def test_wikimedia_error_with_successful_fill_and_enter_is_failed(self):
        report = {
            "action_history": [
                {"action": {"type": "fill", "target": "#searchInput", "value": "Artificial Intelligence"}, "status": "success"},
                {"action": {"type": "press_key", "target": "#searchInput", "value": "Enter"}, "status": "success"},
            ],
            "stopped_reason": "agent_stopped",
            "stop_reason_detail": "The page currently shows a Wikimedia Error and I cannot access the Wikipedia article about Artificial Intelligence to complete the task.",
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "failed")
        self.assertFalse(res["task_completed"])
        self.assertEqual(res["action_success_rate"], 100.0)

    def test_wikimedia_429_automated_request_is_blocked(self):
        report = {
            "action_history": [
                {"action": {"type": "fill", "target": "#searchInput", "value": "Artificial Intelligence"}, "status": "success"},
                {"action": {"type": "press_key", "target": "#searchInput", "value": "Enter"}, "status": "success"},
            ],
            "stopped_reason": "agent_stopped",
            "stop_reason_detail": 'Wikimedia Error 429: "We suspect this request is automated".',
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "blocked")
        self.assertTrue(res["is_blocked"])
        self.assertFalse(res["task_completed"])

    def test_repeated_continue_shopping_clicks_is_incomplete(self):
        report = {
            "action_history": [
                {"action": {"type": "click", "target": "text=Continue shopping"}, "status": "success"}
                for _ in range(7)
            ],
            "stopped_reason": "repeated_action_no_progress",
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "incomplete")
        self.assertFalse(res["task_completed"])

    def test_form_filled_without_submit_is_incomplete(self):
        report = {
            "action_history": [
                {"action": {"type": "click", "target": "Featured Summit"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentName", "value": "Test User"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentEmail", "value": "test@example.com"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentPhone", "value": "9999999999"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentCollege", "value": "Test College"}, "status": "success"},
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "incomplete")
        self.assertFalse(res["task_completed"])

    def test_form_filled_and_submitted_is_completed(self):
        report = {
            "action_history": [
                {"action": {"type": "click", "target": "Featured Summit"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentName", "value": "Test User"}, "status": "success"},
                {"action": {"type": "click", "target": "button[type='submit']"}, "status": "success"},
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "completed")
        self.assertTrue(res["task_completed"])

    def test_unrelated_click_after_fill_is_incomplete(self):
        report = {
            "action_history": [
                {"action": {"type": "fill", "target": "#studentName", "value": "Test User"}, "status": "success"},
                {"action": {"type": "click", "target": "Privacy Policy"}, "status": "success"},
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "incomplete")
        self.assertFalse(res["task_completed"])
        self.assertEqual(res["action_success_rate"], 100.0)

    def test_explicit_inability_to_complete_on_wrong_site_is_incomplete(self):
        report = {
            "action_history": [],
            "observations": [{"url": "https://www.amazon.in/", "title": "Amazon.in"}],
            "stopped_reason": "agent_stopped",
            "stop_reason_detail": "The current page is Amazon.in and does not contain the event registration section for the AI Innovation Summit. The task cannot be completed on this website.",
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "incomplete")
        self.assertFalse(res["task_completed"])

    def test_form_filled_without_submit_is_incomplete(self):
        report = {
            "action_history": [
                {"action": {"type": "click", "target": "Featured Summit"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentName", "value": "Test User"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentEmail", "value": "test@example.com"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentPhone", "value": "9999999999"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentCollege", "value": "Test College"}, "status": "success"},
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "incomplete")
        self.assertFalse(res["task_completed"])

    def test_form_filled_and_submitted_is_completed(self):
        report = {
            "action_history": [
                {"action": {"type": "click", "target": "Featured Summit"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentName", "value": "Test User"}, "status": "success"},
                {"action": {"type": "click", "target": "button[type='submit']"}, "status": "success"},
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "completed")
        self.assertTrue(res["task_completed"])

    def test_unrelated_click_after_fill_is_incomplete(self):
        report = {
            "action_history": [
                {"action": {"type": "fill", "target": "#studentName", "value": "Test User"}, "status": "success"},
                {"action": {"type": "click", "target": "Privacy Policy"}, "status": "success"},
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "incomplete")
        self.assertFalse(res["task_completed"])

    def test_patience_exhausted_is_incomplete(self):
        report = {
            "action_history": [
                {"action": {"type": "click"}, "status": "success"},
            ],
            "stopped_reason": "patience_exhausted",
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "incomplete")
        self.assertFalse(res["task_completed"])

    def test_form_filled_without_submit_is_incomplete(self):
        report = {
            "action_history": [
                {"action": {"type": "click", "target": "Featured Summit"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentName", "value": "Test User"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentEmail", "value": "test@example.com"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentPhone", "value": "9999999999"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentCollege", "value": "Test College"}, "status": "success"},
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "incomplete")
        self.assertFalse(res["task_completed"])

    def test_form_filled_and_submitted_is_completed(self):
        report = {
            "action_history": [
                {"action": {"type": "click", "target": "Featured Summit"}, "status": "success"},
                {"action": {"type": "fill", "target": "#studentName", "value": "Test User"}, "status": "success"},
                {"action": {"type": "click", "target": "button[type='submit']"}, "status": "success"},
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "completed")
        self.assertTrue(res["task_completed"])

    def test_unrelated_click_after_fill_is_incomplete(self):
        report = {
            "action_history": [
                {"action": {"type": "fill", "target": "#studentName", "value": "Test User"}, "status": "success"},
                {"action": {"type": "click", "target": "Privacy Policy"}, "status": "success"},
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "incomplete")
        self.assertFalse(res["task_completed"])

    def test_access_blocked_is_blocked_with_zero_success(self):
        report = {
            "action_history": [
                {"action": {"type": "click"}, "status": "success"},
            ],
            "access_status": {"blocked": True, "gate_type": "captcha", "reason": "CAPTCHA"},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "blocked")
        self.assertFalse(res["task_completed"])
        self.assertEqual(res["success_rate"], 0.0)

    def test_partial_action_success_is_failed_task(self):
        report = {
            "action_history": [
                {"action": {"type": "click"}, "status": "success"},
                {"action": {"type": "fill"}, "status": "failed"},
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "failed")
        self.assertFalse(res["task_completed"])
        self.assertEqual(res["action_success_rate"], 50.0)

    def test_verified_completion(self):
        report = {
            "action_history": [
                {"action": {"type": "fill", "target": "#name", "value": "Test"}, "status": "success"},
                {"action": {"type": "click", "target": "button[type='submit']"}, "status": "success"},
                {"action": {"type": "stop"}, "status": "success"},
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "completed")
        self.assertTrue(res["task_completed"])

    def test_unrelated_click_after_fill_is_incomplete(self):
        report = {
            "action_history": [
                {"action": {"type": "fill", "target": "#studentName", "value": "Test User"}, "status": "success"},
                {"action": {"type": "click", "target": "Privacy Policy"}, "status": "success"},
            ],
            "access_status": {"blocked": False, "gate_type": "none", "reason": None},
        }
        res = self.evaluator.evaluate_session(report)
        self.assertEqual(res["outcome_status"], "incomplete")
        self.assertFalse(res["task_completed"])
        self.assertEqual(res["action_success_rate"], 100.0)


if __name__ == "__main__":
    unittest.main()
