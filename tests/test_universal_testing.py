import functools
import http.server
import socketserver
import threading
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

from backend.agents.user_agent import UserAgent
from backend.analyzer.issue_detector import IssueDetector
from backend.browser.browser_controller import BrowserController
from backend.constraints.human_constraints import HumanConstraints
from backend.evaluation.evaluator import Evaluator
from backend.personas.persona_generator import generate_personas
from experiments.experiment_runner import ExperimentRunner
from experiments.storage_api import compare_saved_experiments


class TestSafetyGuardrails(unittest.TestCase):
    def test_blocks_unsafe_commitments_and_credentials(self):
        unsafe_actions = [
            {"type": "click", "target": "Buy Now", "reason": "Purchase item"},
            {"type": "click", "target": "button:has-text('Proceed to Checkout')", "reason": "Checkout"},
            {"type": "click", "target": "#placeOrder", "reason": "Place Order"},
            {"type": "click", "target": "Book Now", "reason": "Confirm booking"},
            {"type": "click", "target": "Sign In", "reason": "Log in to account"},
            {"type": "click", "target": "Delete Account", "reason": "Remove account"},
            {"type": "fill", "target": "input[type='password']", "value": "secret123", "reason": "Enter password"},
        ]
        for action in unsafe_actions:
            allowed, reason = UserAgent.check_action_safety(action)
            self.assertFalse(allowed, f"Expected unsafe action to be blocked: {action}")
            self.assertIsNotNone(reason)

    def test_allows_safe_browsing_search_and_campusconnect_demo(self):
        safe_actions = [
            {"type": "fill", "target": "#twotabsearchtextbox", "value": "wireless headphones", "reason": "Search"},
            {"type": "press_key", "target": "#twotabsearchtextbox", "value": "Enter", "reason": "Submit search"},
            {"type": "click", "target": "text=Electronics", "reason": "Filter category"},
            {"type": "scroll", "target": "", "value": "", "reason": "Scroll results"},
            {"type": "click", "target": "button[type='submit']", "reason": "Confirm & Register Pass on CampusConnect"},
        ]
        for action in safe_actions:
            allowed, reason = UserAgent.check_action_safety(action)
            self.assertTrue(allowed, f"Expected safe action to be allowed: {action} ({reason})")

    def test_execute_action_records_safety_block_without_browser_call(self):
        mock_browser = MagicMock()
        mock_browser.page.url = "https://www.amazon.in/dp/B000"
        agent = UserAgent({"id": "P1"}, HumanConstraints(enabled=True), mock_browser)
        res = agent.execute_action({"type": "click", "target": "Buy Now", "reason": "Checkout"})
        self.assertEqual(res["status"], "blocked_safety")
        self.assertEqual(agent.stopped_reason, "safety_guardrail")
        self.assertEqual(len(agent.safety_blocks), 1)
        mock_browser.page.locator.assert_not_called()


class TestAccessGateAndEvaluation(unittest.TestCase):
    def test_detect_access_gate_for_captcha_and_normal_ecommerce(self):
        browser = BrowserController()
        try:
            browser.open_website("about:blank")
            browser.page.set_content(
                "<html><title>Robot Check</title><body><p>Enter the characters you see below</p><input id='captchacharacters'/></body></html>"
            )
            gate = browser.detect_access_gate(200)
            self.assertTrue(gate["blocked"])
            self.assertEqual(gate["gate_type"], "captcha")

            # Normal homepage with a Sign In link and search bar must NOT be marked blocked
            links_html = "".join(f"<a href='/p{i}'>Item {i}</a>" for i in range(30))
            browser.page.set_content(
                f"<html><title>Shop</title><body><a href='/login'>Sign in</a><input type='search' aria-label='Search'/>{links_html}</body></html>"
            )
            gate_normal = browser.detect_access_gate(200)
            self.assertFalse(gate_normal["blocked"])
            self.assertEqual(gate_normal["gate_type"], "none")
        finally:
            browser.close_browser()

    def test_evaluator_does_not_classify_blocked_as_usability_pass_or_fail(self):
        evaluator = Evaluator()
        report = {
            "action_history": [],
            "access_status": {
                "blocked": True,
                "gate_type": "captcha",
                "reason": "CAPTCHA detected",
            },
        }
        ev = evaluator.evaluate_session(report)
        self.assertTrue(ev["is_blocked"])
        self.assertEqual(ev["outcome_status"], "blocked")

    def test_campusconnect_issue_detector_preserves_ui001_to_ui010(self):
        detector = IssueDetector()
        sample_obs = {
            "visible_buttons": [{"text": "", "aria_label": None}],
            "visible_links": [{"text": "", "aria_label": None}],
            "visible_inputs": [{"has_accessible_label": False}],
            "visible_selects": [{"options": []}],
            "visible_images": [{"has_alt": False}],
            "visible_headings": [{"tag": "h2", "text": ""}],
            "visible_forms": [{"submit_button_count": 0}],
        }
        res = detector.detect_issues(sample_obs)
        ids = [i["id"] for i in res["issues"]]
        self.assertIn("UI003_0", ids)
        self.assertIn("UI004_0", ids)
        self.assertIn("UI005_0", ids)
        self.assertIn("UI006_0", ids)
        self.assertIn("UI007_0", ids)
        self.assertIn("UI008_0", ids)
        self.assertIn("UI009", ids)
        self.assertIn("UI010_0", ids)


class TestStorageComparisonIsolation(unittest.TestCase):
    def test_compare_saved_excludes_blocked_and_does_not_mix_domains(self):
        sample_records = [
            {
                "saved_at": "2026-12-03T10:00:00",
                "experiment": {
                    "experiment_id": "E1",
                    "experiment_name": "Baseline Agent",
                    "domain": "127.0.0.1:5500",
                    "status": "completed",
                    "agent_results": {"session_report": {"action_history": [{"status": "success"}]}},
                    "evaluation": {"total_actions": 1, "successful_actions": 1, "failed_actions": 0, "success_rate": 100.0},
                },
            },
            {
                "saved_at": "2026-12-03T10:05:00",
                "experiment": {
                    "experiment_id": "E2",
                    "experiment_name": "Persona Only",
                    "domain": "127.0.0.1:5500",
                    "status": "completed",
                    "agent_results": {"session_report": {"action_history": [{"status": "success"}]}},
                    "evaluation": {"total_actions": 1, "successful_actions": 1, "failed_actions": 0, "success_rate": 100.0},
                },
            },
            {
                "saved_at": "2026-12-03T10:10:00",
                "experiment": {
                    "experiment_id": "E3",
                    "experiment_name": "Persona + Human Constraints",
                    "domain": "www.amazon.in",
                    "status": "blocked",
                    "access_status": {"blocked": True, "gate_type": "captcha"},
                    "agent_results": {"session_report": {"action_history": []}},
                    "evaluation": {"total_actions": 0, "is_blocked": True, "outcome_status": "blocked"},
                },
            },
        ]
        with patch("experiments.storage_api.storage.get_all_results", return_value=sample_records):
            res = compare_saved_experiments(domain=None, task=None, include_mixed=False)
            self.assertEqual(res["experiments_compared"], 2)
            self.assertEqual(res["comparison_scope"]["domain"], "127.0.0.1:5500")
            self.assertEqual(res["comparison_scope"]["excluded_blocked"], 1)


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


class TestCampusConnectAndSearchIntegration(unittest.TestCase):
    def test_campusconnect_local_http_fill_and_submit(self):
        handler = functools.partial(
            _QuietHandler,
            directory=str(Path("test-site").resolve()),
        )
        socketserver.TCPServer.allow_reuse_address = True
        try:
            httpd = socketserver.TCPServer(("127.0.0.1", 5500), handler)
        except OSError:
            # Port 5500 already bound by running local test server; test directly against it
            httpd = None

        thread = None
        if httpd is not None:
            thread = threading.Thread(target=httpd.serve_forever, daemon=True)
            thread.start()

        browser = BrowserController()
        try:
            with patch.dict("os.environ", {"ALLOW_LOCAL_TEST_TARGETS": "true"}):
                obs = browser.open_website("http://127.0.0.1:5500/event-details.html")
                self.assertFalse(obs["access_gate"]["blocked"])
                agent = UserAgent(
                    {"id": "P1", "name": "First-Time User"},
                    HumanConstraints(patience_budget=10),
                    browser,
                )
                self.assertEqual(
                    agent.execute_action({"type": "fill", "target": "#studentName", "value": "Alex Morgan"})["status"],
                    "success",
                )
                self.assertEqual(
                    agent.execute_action({"type": "fill", "target": "#studentEmail", "value": "alex@university.edu"})["status"],
                    "success",
                )
                self.assertEqual(
                    agent.execute_action({"type": "fill", "target": "#studentPhone", "value": "9876543210"})["status"],
                    "success",
                )
                self.assertEqual(
                    agent.execute_action({"type": "fill", "target": "#studentCollege", "value": "Computer Science"})["status"],
                    "success",
                )
                click_res = agent.execute_action(
                    {"type": "click", "target": "button[type='submit']", "value": ""}
                )
                self.assertEqual(click_res["status"], "success")
                self.assertIn("confirmation", browser.page.url)
        finally:
            browser.close_browser()
            if httpd is not None:
                httpd.shutdown()
                httpd.server_close()

    def test_personas_p1_to_p4_and_e1_e2_e3_preserved(self):
        personas = generate_personas()
        self.assertEqual([p["id"] for p in personas], ["P1", "P2", "P3", "P4"])

        runner = ExperimentRunner()
        exps = runner.get_experiments()
        self.assertEqual(set(exps.keys()), {"E1", "E2", "E3"})
        self.assertFalse(exps["E1"]["persona_enabled"])
        self.assertTrue(exps["E2"]["persona_enabled"])
        self.assertFalse(exps["E2"]["constraints_enabled"])
        self.assertTrue(exps["E3"]["persona_enabled"])
        self.assertTrue(exps["E3"]["constraints_enabled"])


if __name__ == "__main__":
    unittest.main()
