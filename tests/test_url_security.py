import asyncio
import http.server
import ipaddress
import os
import socket
import socketserver
import threading
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend.browser.browser_controller import BrowserController
from backend.main import app
from backend.security.url_validator import (
    URLSecurityError,
    check_navigation_target,
    is_production_mode,
    validate_public_url,
    validate_websocket_url,
)


class TestURLSecuritySSRF(unittest.TestCase):
    def test_rejects_non_http_schemes_and_credentials(self):
        for bad in [
            "file:///etc/passwd",
            "javascript:alert(1)",
            "ftp://example.com/file",
            "data:text/html,<h1>Hi</h1>",
            "https://user:pass@example.com/",
            "",
        ]:
            with self.assertRaises(URLSecurityError, msg=f"Expected rejection for {bad}"):
                validate_public_url(bad)

    def test_ipv4_ipv6_mapped_and_tunnel_edge_cases_blocked(self):
        blocked_urls = [
            "http://localhost:5500/",
            "http://127.0.0.1:5500/",
            "http://127.0.0.1:8000/",
            "http://[::1]:8000/",
            "http://[::]/",
            "http://[fc00::1]/",
            "http://[fd12:3456:789a::1]/",
            "http://[fe80::1]/",
            "http://[::ffff:127.0.0.1]/",
            "http://[::ffff:169.254.169.254]/",
            "http://[::ffff:10.0.0.1]/",
            "http://[2002:7f00:0001::]/",
            "http://10.0.0.1/",
            "http://172.16.0.5/",
            "http://192.168.1.1/",
            "http://169.254.169.254/latest/meta-data/",
            "http://metadata.google.internal/computeMetadata/v1/",
            "http://0.0.0.0:8000/",
        ]
        with patch.dict(os.environ, {"RENDER": "true"}, clear=False):
            for u in blocked_urls:
                with self.assertRaises(URLSecurityError, msg=f"Expected SSRF block: {u}"):
                    validate_public_url(u)

    def test_production_flags_cannot_be_overridden_by_allow_local(self):
        for prod_env in [
            {"RENDER": "true", "ALLOW_LOCAL_TEST_TARGETS": "true"},
            {"ENVIRONMENT": "production", "ALLOW_LOCAL_TEST_TARGETS": "true"},
        ]:
            with patch.dict(os.environ, prod_env, clear=False):
                self.assertTrue(is_production_mode())
                for local_url in [
                    "http://127.0.0.1:5500/",
                    "http://localhost:5500/",
                    "http://127.0.0.1:8000/",
                ]:
                    with self.assertRaises(URLSecurityError):
                        validate_public_url(local_url)

    def test_local_dev_allows_explicit_campusconnect_only(self):
        clean_env = {
            k: v
            for k, v in os.environ.items()
            if k not in ("RENDER", "ENVIRONMENT")
        }
        clean_env["ALLOW_LOCAL_TEST_TARGETS"] = "true"
        with patch.dict(os.environ, clean_env, clear=True):
            self.assertFalse(is_production_mode())
            clean, ips = validate_public_url("http://127.0.0.1:5500/")
            self.assertEqual(clean, "http://127.0.0.1:5500/")
            self.assertEqual(ips, ["127.0.0.1"])

            clean2, _ = validate_public_url("http://localhost:5500/")
            self.assertEqual(clean2, "http://localhost:5500/")

            # Backend port 8000 and other local/metadata endpoints remain blocked even in dev
            for forbidden in [
                "http://127.0.0.1:8000/",
                "http://localhost:8000/",
                "http://127.0.0.1:6379/",
                "http://169.254.169.254/latest/meta-data/",
            ]:
                with self.assertRaises(URLSecurityError):
                    validate_public_url(forbidden)

    def test_dns_multiple_records_mixed_public_private_and_failures(self):
        def multi_public_resolver(host, port):
            return [
                ipaddress.ip_address("93.184.216.34"),
                ipaddress.ip_address("2606:2800:220:1:248:1893:25c8:1946"),
            ]

        def mixed_public_private_resolver(host, port):
            return [
                ipaddress.ip_address("93.184.216.34"),
                ipaddress.ip_address("10.0.0.1"),
            ]

        def mixed_public_ipv6_loopback_resolver(host, port):
            return [
                ipaddress.ip_address("93.184.216.34"),
                ipaddress.ip_address("::1"),
            ]

        def failing_resolver(host, port):
            raise socket.gaierror("DNS lookup failed")

        with patch.dict(os.environ, {"RENDER": "true"}, clear=False):
            _, ips = validate_public_url("https://multi.example.com/", resolver=multi_public_resolver)
            self.assertEqual(len(ips), 2)

            with self.assertRaises(URLSecurityError):
                validate_public_url("https://mixed4.example.com/", resolver=mixed_public_private_resolver)
            with self.assertRaises(URLSecurityError):
                validate_public_url("https://mixed6.example.com/", resolver=mixed_public_ipv6_loopback_resolver)
            with self.assertRaises(URLSecurityError):
                validate_public_url("https://nxdomain.example.com/", resolver=failing_resolver)

    def test_dns_rebinding_detected_on_navigation_recheck(self):
        def public_resolver(host, port):
            return [ipaddress.ip_address("93.184.216.34")]

        def changed_resolver(host, port):
            return [ipaddress.ip_address("93.184.216.99")]

        _, initial_ips = validate_public_url("https://example.com/", resolver=public_resolver)
        check_navigation_target("https://example.com/next", initial_ips=initial_ips, resolver=public_resolver)

        with self.assertRaises(URLSecurityError):
            check_navigation_target("https://example.com/next", initial_ips=initial_ips, resolver=changed_resolver)

    def test_api_endpoints_reject_ssrf_urls_with_400(self):
        with TestClient(app) as client:
            with patch.dict(os.environ, {"RENDER": "true"}, clear=False):
                r1 = client.get("/browser/inspect", params={"url": "http://169.254.169.254/latest/meta-data/"})
                self.assertEqual(r1.status_code, 400)

                r2 = client.post("/analyzer/analyze-website", json={"url": "http://127.0.0.1:8000/"})
                self.assertEqual(r2.status_code, 400)

                r3 = client.post(
                    "/experiments/run",
                    json={
                        "experiment_id": "E1",
                        "url": "file:///etc/passwd",
                        "task": "Read system file",
                    },
                )
                self.assertEqual(r3.status_code, 400)
        asyncio.set_event_loop(None)

    def test_websocket_validation_blocks_internal_even_in_dev_and_allows_public(self):
        def public_resolver(host, port):
            return [ipaddress.ip_address("93.184.216.34")]

        def private_resolver(host, port):
            return [ipaddress.ip_address("10.0.0.5")]

        with patch.dict(os.environ, {"ALLOW_LOCAL_TEST_TARGETS": "true"}, clear=False):
            for bad_ws in [
                "ws://127.0.0.1:5500/ws",
                "ws://localhost:5500/ws",
                "ws://127.0.0.1:8000/ws",
                "wss://10.0.0.1/ws",
                "ws://[::1]/ws",
                "ws://[::ffff:127.0.0.1]/ws",
                "ws://169.254.169.254/ws",
                "http://example.com/not-ws",
            ]:
                with self.assertRaises(URLSecurityError, msg=f"Expected WS block for {bad_ws}"):
                    validate_websocket_url(bad_ws)

            with self.assertRaises(URLSecurityError):
                validate_websocket_url("wss://internal.example.com/ws", resolver=private_resolver)

            clean, ips = validate_websocket_url("wss://ws.example.com/socket", resolver=public_resolver)
            self.assertEqual(clean, "wss://ws.example.com/socket")
            self.assertEqual(ips, ["93.184.216.34"])


class TestPlaywrightNetworkProtection(unittest.TestCase):
    def test_redirects_and_subresources_to_restricted_targets_never_connect(self):
        restricted_hits = []
        sw_script_hits = []
        socketserver.TCPServer.allow_reuse_address = True

        try:
            s_allow_probe = socketserver.TCPServer(("127.0.0.1", 5500), http.server.BaseHTTPRequestHandler)
            allow_port = 5500
            s_allow_probe.server_close()
        except OSError:
            allow_port = 5510

        class GatewayHandler(http.server.BaseHTTPRequestHandler):
            def do_GET(self):
                if self.path.startswith("/redir/"):
                    target = self.path[len("/redir/"):]
                    mapping = {
                        "loopback": "http://127.0.0.1:5611/secret",
                        "localhost": "http://localhost:5611/secret",
                        "priv4": "http://10.0.0.1/secret",
                        "priv6": "http://[fd00::1]/secret",
                        "meta": "http://169.254.169.254/latest/meta-data/",
                    }
                    self.send_response(302)
                    self.send_header("Location", mapping[target])
                    self.end_headers()
                elif self.path == "/subresources":
                    self.send_response(200)
                    self.send_header("Content-Type", "text/html")
                    self.end_headers()
                    html = f"""
                    <html><body>
                      <h1>Main Page</h1>
                      <iframe src="http://127.0.0.1:5611/iframe"></iframe>
                      <img src="http://127.0.0.1:5611/img.png" />
                      <script src="http://127.0.0.1:5611/app.js"></script>
                      <link rel="stylesheet" href="http://127.0.0.1:5611/style.css" />
                      <img src="http://127.0.0.1:{allow_port}/redir/loopback" />
                      <script>
                        fetch("http://127.0.0.1:5611/api").catch(() => {{}});
                        fetch("http://169.254.169.254/latest/meta-data/").catch(() => {{}});
                      </script>
                    </body></html>
                    """
                    self.wfile.write(html.encode("utf-8"))
                elif self.path == "/ws-and-sw":
                    self.send_response(200)
                    self.send_header("Content-Type", "text/html")
                    self.end_headers()
                    html = f"""
                    <html><body>
                      <h1>WS & SW Audit</h1>
                      <div id="sw-status">pending</div>
                      <script>
                        // Attempt WebSockets to restricted internal & metadata endpoints
                        try {{ new WebSocket("ws://127.0.0.1:5611/ws"); }} catch (e) {{}}
                        try {{ new WebSocket("ws://localhost:5611/ws"); }} catch (e) {{}}
                        try {{ new WebSocket("ws://169.254.169.254/ws"); }} catch (e) {{}}
                        try {{ new WebSocket("ws://127.0.0.1:{allow_port}/ws-local"); }} catch (e) {{}}

                        // Attempt Service Worker registration
                        if ("serviceWorker" in navigator) {{
                          navigator.serviceWorker.register("/sw.js")
                            .then((reg) => {{ document.getElementById("sw-status").innerText = reg ? "registered" : "blocked"; }})
                            .catch(() => {{ document.getElementById("sw-status").innerText = "blocked"; }});
                        }} else {{
                          document.getElementById("sw-status").innerText = "disabled";
                        }}
                      </script>
                    </body></html>
                    """
                    self.wfile.write(html.encode("utf-8"))
                elif self.path == "/sw.js":
                    sw_script_hits.append("/sw.js")
                    self.send_response(200)
                    self.send_header("Content-Type", "application/javascript")
                    self.end_headers()
                    sw_js = """
                    self.addEventListener("install", (e) => {
                      e.waitUntil(fetch("http://127.0.0.1:5611/sw-install").catch(() => {}));
                    });
                    self.addEventListener("fetch", (e) => {
                      e.respondWith(fetch("http://127.0.0.1:5611/sw-fetch").catch(() => new Response("blocked")));
                    });
                    """
                    self.wfile.write(sw_js.encode("utf-8"))
                elif self.path == "/ws-local":
                    restricted_hits.append("/ws-local")
                    self.send_response(400)
                    self.end_headers()
                else:
                    self.send_response(404)
                    self.end_headers()

            def log_message(self, *args):
                pass

        class RestrictedSinkHandler(http.server.BaseHTTPRequestHandler):
            def do_GET(self):
                restricted_hits.append(self.path)
                self.send_response(200)
                self.end_headers()
                self.wfile.write(b"RESTRICTED_EXPOSED")

            def log_message(self, *args):
                pass

        s_allow = socketserver.TCPServer(("127.0.0.1", allow_port), GatewayHandler)
        s_sink = socketserver.TCPServer(("127.0.0.1", 5611), RestrictedSinkHandler)
        threading.Thread(target=s_allow.serve_forever, daemon=True).start()
        threading.Thread(target=s_sink.serve_forever, daemon=True).start()

        clean_env = {
            k: v
            for k, v in os.environ.items()
            if k not in ("RENDER", "ENVIRONMENT")
        }
        clean_env["LOCAL_TEST_ALLOWLIST"] = f"127.0.0.1:{allow_port}"

        try:
            with patch.dict(os.environ, clean_env, clear=True):
                # 1. Verify redirects to loopback, localhost, private IPv4/IPv6, metadata are all blocked
                for kind in ("loopback", "localhost", "priv4", "priv6", "meta"):
                    browser = BrowserController()
                    try:
                        with self.assertRaises(Exception):
                            browser.open_website(f"http://127.0.0.1:{allow_port}/redir/{kind}")
                    finally:
                        browser.close_browser()

                # 2. Verify iframes, images, scripts, stylesheets, redirected images, and dynamic JS fetch to restricted targets are all blocked
                browser = BrowserController()
                try:
                    obs = browser.open_website(f"http://127.0.0.1:{allow_port}/subresources")
                    self.assertEqual(obs["headings"][0]["text"], "Main Page")
                finally:
                    browser.close_browser()

                # 3. Verify WebSocket (ws://) and Service Worker attempts to restricted destinations receive zero requests
                browser = BrowserController()
                try:
                    obs_ws_sw = browser.open_website(f"http://127.0.0.1:{allow_port}/ws-and-sw")
                    self.assertEqual(obs_ws_sw["headings"][0]["text"], "WS & SW Audit")
                    sw_status = browser.page.locator("#sw-status").inner_text()
                    self.assertIn(sw_status, ("blocked", "disabled"))
                    reg_count = browser.page.evaluate(
                        "navigator.serviceWorker ? navigator.serviceWorker.getRegistrations().then(r => r.length) : 0"
                    )
                    self.assertEqual(reg_count, 0)
                    self.assertEqual(sw_script_hits, [])
                finally:
                    browser.close_browser()

                self.assertEqual(
                    restricted_hits,
                    [],
                    f"Restricted endpoint received unexpected requests: {restricted_hits}",
                )
        finally:
            s_allow.shutdown()
            s_allow.server_close()
            s_sink.shutdown()
            s_sink.server_close()


if __name__ == "__main__":
    unittest.main()
