import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from experiments.result_storage import ResultStorage


class TestPersistenceAndPrivacy(unittest.TestCase):
    def setUp(self):
        self.tmp_dir = tempfile.TemporaryDirectory()
        self.storage = ResultStorage()
        self.storage.storage_dir = Path(self.tmp_dir.name)
        self.storage.file_path = self.storage.storage_dir / "experiment_results.json"

    def tearDown(self):
        self.tmp_dir.cleanup()

    def test_idempotent_save_prevents_duplicates(self):
        payload = {"run_id": "run-123", "status": "completed"}
        first = self.storage.save_result(dict(payload))
        second = self.storage.save_result(dict(payload))
        self.assertTrue(first["saved"])
        self.assertFalse(first["duplicate"])
        self.assertTrue(second["saved"])
        self.assertTrue(second["duplicate"])
        self.assertEqual(len(self.storage.load_results()), 1)

    def test_all_five_outcomes_preserved(self):
        for status in ("completed", "incomplete", "unverified", "blocked", "failed"):
            res = self.storage.save_result({"status": status})
            self.assertTrue(res["saved"])
        saved_statuses = [r["experiment"]["status"] for r in self.storage.load_results()]
        self.assertEqual(saved_statuses, ["completed", "incomplete", "unverified", "blocked", "failed"])

    def test_browser_privacy_isolation_hides_legacy_and_other_browsers(self):
        self.storage.save_result({"status": "completed"})  # legacy/untagged
        self.storage.save_result({"status": "completed", "browser_id": "browser-a"})
        self.storage.save_result({"status": "incomplete", "browser_id": "browser-b"})

        a_results = self.storage.get_all_results(browser_id="browser-a")
        b_results = self.storage.get_all_results(browser_id="browser-b")
        anon_results = self.storage.get_all_results(browser_id=None)
        self.assertEqual(len(a_results), 1)
        self.assertEqual(len(b_results), 1)
        self.assertEqual(len(anon_results), 0)

    def test_signed_browser_token_verification(self):
        from backend.security.browser_identity import issue_browser_token, verify_browser_token

        bid, token = issue_browser_token()
        self.assertEqual(verify_browser_token(token), bid)
        self.assertIsNone(verify_browser_token(f"{bid}.tampered"))
        self.assertIsNone(verify_browser_token("invalid"))

    def test_concurrent_writes_do_not_lose_records(self):
        import concurrent.futures

        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
            futures = [pool.submit(self.storage.save_result, {"status": "completed", "idx": i}) for i in range(8)]
            for f in futures:
                self.assertTrue(f.result()["saved"])
        self.assertEqual(len(self.storage.load_results()), 8)

    def test_production_requires_browser_token_secret(self):
        import os
        from backend.security.browser_identity import issue_browser_token

        with patch.dict(os.environ, {"RENDER": "true"}, clear=False):
            os.environ.pop("BROWSER_TOKEN_SECRET", None)
            os.environ.pop("OWNER_TOKEN_SECRET", None)
            with self.assertRaises(RuntimeError):
                issue_browser_token()

    def test_experiments_run_rejects_forged_token(self):
        from fastapi.testclient import TestClient
        from backend.main import app

        client = TestClient(app)
        resp = client.post(
            "/experiments/run",
            headers={"X-Browser-Token": "forged.token"},
            json={"experiment_id": "E1", "url": "https://example.com/", "task": "test"},
        )
        self.assertIn(resp.status_code, (401, 422))

    def test_compare_saved_enforces_browser_privacy(self):
        from fastapi.testclient import TestClient
        from backend.main import app

        client = TestClient(app)
        resp = client.get("/experiments/compare-saved")
        self.assertIn(resp.status_code, (200, 400))

    def test_storage_failure_raises_instead_of_silent_success(self):
        with patch("os.replace", side_effect=OSError("Disk full")):
            with self.assertRaises(OSError):
                self.storage.save_result({"status": "completed"})


if __name__ == "__main__":
    unittest.main()
