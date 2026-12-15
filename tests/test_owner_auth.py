import os
import time
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend.main import app
from backend.security import auth_manager


class TestOwnerAuthSecurity(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)
        auth_manager._login_failures.clear()
        auth_manager._revoked_jtis.clear()

    def test_admin_status_does_not_leak_username(self):
        resp = self.client.get("/admin/status")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIn("owner_configured", data)
        self.assertNotIn("owner_username", data)
        self.assertNotIn("username", data)

    def test_login_rate_limiting_after_five_failures(self):
        with patch.object(auth_manager, "_verify_password", return_value=False):
            for _ in range(5):
                resp = self.client.post(
                    "/admin/login",
                    json={"username": "owner", "password": "wrong-password"},
                )
                self.assertEqual(resp.status_code, 401)

            blocked = self.client.post(
                "/admin/login",
                json={"username": "owner", "password": "wrong-password"},
            )
            self.assertEqual(blocked.status_code, 429)

    def test_cookie_csrf_and_logout_revocation(self):
        token = auth_manager._sign_token({
            "sub": "test_owner",
            "role": "owner",
            "jti": "test-jti-123",
            "exp": int(time.time()) + 3600,
        })
        # Cookie-based mutation without X-CSRF-Token should be rejected (403)
        self.client.cookies.set("sul_owner_session", token)
        self.client.cookies.set("sul_csrf_token", "csrf-secret-123")

        no_csrf = self.client.post(
            "/admin/settings",
            json={"theme": "espresso"},
        )
        self.assertEqual(no_csrf.status_code, 403)

        # Logout with valid CSRF token revokes the token
        logout_resp = self.client.post(
            "/admin/logout",
            headers={"X-CSRF-Token": "csrf-secret-123"},
        )
        self.assertEqual(logout_resp.status_code, 200)

        # Using the revoked token via Bearer header must fail with 401
        verify_after_logout = self.client.get(
            "/admin/verify",
            headers={"Authorization": f"Bearer {token}"},
        )
        self.assertEqual(verify_after_logout.status_code, 401)

    def test_setup_disabled_in_production(self):
        with patch.dict(os.environ, {"RENDER": "true"}, clear=False):
            os.environ.pop("ALLOW_OWNER_SETUP", None)
            resp = self.client.post(
                "/admin/setup",
                json={"username": "owner", "password": "StrongPassword123!"},
            )
            self.assertEqual(resp.status_code, 403)


if __name__ == "__main__":
    unittest.main()
