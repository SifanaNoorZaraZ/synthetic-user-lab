"""
Authentication, Authorization & Rate Limiting Manager
Exclusive Owner Security & Public Session Protection
"""
import os
import json
import time
import hmac
import hashlib
import secrets
from pathlib import Path
from typing import Optional, Dict, Any
from fastapi import HTTPException, Security, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

PROJECT_ROOT = Path(__file__).resolve().parents[2]
AUTH_FILE = PROJECT_ROOT / "data" / "owner_auth.json"
SETTINGS_FILE = PROJECT_ROOT / "data" / "platform_settings.json"

# In-memory rate limiting tracker: {ip_address: [timestamp, ...]}
_rate_limits: Dict[str, list] = {}
MAX_REQUESTS_PER_MINUTE = 40

# Login brute-force protection: max 5 failed attempts per 15 minutes
_login_failures: Dict[str, list] = {}
MAX_LOGIN_FAILURES = 5
LOGIN_WINDOW_SECONDS = 900

# Revoked session JTIs (invalidated on logout)
_revoked_jtis: set[str] = set()

# Secret key for HMAC token signing (read from env or generated consistently)
SECRET_KEY = os.environ.get("SUL_OWNER_SECRET_KEY", "sul_research_lab_secure_master_key_2026_x99").encode("utf-8")

security_scheme = HTTPBearer(auto_error=False)


def _hash_password(password: str, salt: Optional[bytes] = None) -> tuple[str, str]:
    """Hashes password using PBKDF2-HMAC-SHA256 with random 16-byte salt."""
    if salt is None:
        salt = secrets.token_bytes(16)
    hashed = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100_000)
    return salt.hex(), hashed.hex()


def _verify_password(password: str, salt_hex: str, hash_hex: str) -> bool:
    """Constant-time password verification."""
    salt = bytes.fromhex(salt_hex)
    _, expected_hash = _hash_password(password, salt)
    return hmac.compare_digest(expected_hash, hash_hex)


def _sign_token(payload: dict) -> str:
    """Generates an HMAC-SHA256 signed bearer token."""
    payload_json = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
    signature = hmac.new(SECRET_KEY, payload_json, hashlib.sha256).hexdigest()
    # token format: payload_hex.signature
    return f"{payload_json.hex()}.{signature}"


def _verify_token(token: str) -> Optional[dict]:
    """Validates an HMAC-SHA256 signed token and checks expiration."""
    try:
        parts = token.split(".")
        if len(parts) != 2:
            return None
        payload_hex, signature = parts
        payload_bytes = bytes.fromhex(payload_hex)
        expected_sig = hmac.new(SECRET_KEY, payload_bytes, hashlib.sha256).hexdigest()
        if not hmac.compare_digest(expected_sig, signature):
            return None
        payload = json.loads(payload_bytes.decode("utf-8"))
        # Check expiration
        if payload.get("exp", 0) < time.time():
            return None
        return payload
    except Exception:
        return None


class AuthManager:
    @staticmethod
    def is_owner_initialized() -> bool:
        """Returns True if the owner has completed initial setup."""
        return AUTH_FILE.exists()

    @staticmethod
    def setup_owner(username: str, password: str) -> dict:
        """
        Initializes the sole platform owner.
        Cannot be called again once initialized, ensuring ownership exclusivity.
        """
        if AuthManager.is_owner_initialized():
            raise HTTPException(
                status_code=400,
                detail="Platform owner is already initialized. Please login using your owner credentials."
            )

        if len(password) < 8:
            raise HTTPException(status_code=400, detail="Password must be at least 8 characters long.")

        salt_hex, hash_hex = _hash_password(password)
        data = {
            "username": username.strip(),
            "salt": salt_hex,
            "hash": hash_hex,
            "role": "owner",
            "created_at": time.time(),
            "last_login": time.time()
        }
        AUTH_FILE.parent.mkdir(parents=True, exist_ok=True)
        with open(AUTH_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)

        # Issue 7-day token for owner with unique jti
        exp = time.time() + (7 * 24 * 3600)
        jti = secrets.token_hex(16)
        token = _sign_token({"sub": username, "role": "owner", "exp": exp, "jti": jti})

        return {
            "message": "Owner account successfully configured. You now have exclusive administrative access.",
            "token": token,
            "role": "owner",
            "username": username
        }

    @staticmethod
    def _check_login_rate_limit(client_ip: str):
        now = time.time()
        cutoff = now - LOGIN_WINDOW_SECONDS
        failures = [t for t in _login_failures.get(client_ip, []) if t > cutoff]
        _login_failures[client_ip] = failures
        if len(failures) >= MAX_LOGIN_FAILURES:
            raise HTTPException(
                status_code=429,
                detail="Too many failed login attempts. Please wait 15 minutes before trying again."
            )

    @staticmethod
    def _record_login_failure(client_ip: str):
        now = time.time()
        cutoff = now - LOGIN_WINDOW_SECONDS
        failures = [t for t in _login_failures.get(client_ip, []) if t > cutoff]
        failures.append(now)
        _login_failures[client_ip] = failures

    @staticmethod
    def authenticate_owner(username: str, password: str, client_ip: str = "unknown") -> dict:
        """Verifies owner credentials with brute-force protection and returns session token."""
        AuthManager._check_login_rate_limit(client_ip)

        if not AuthManager.is_owner_initialized():
            raise HTTPException(
                status_code=400,
                detail="Owner account is not yet configured."
            )

        try:
            with open(AUTH_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
        except Exception:
            raise HTTPException(status_code=500, detail="Failed to read owner authentication record.")

        if username.strip() != data.get("username") or not _verify_password(password, data.get("salt"), data.get("hash")):
            AuthManager._record_login_failure(client_ip)
            raise HTTPException(status_code=401, detail="Invalid owner username or password.")

        # Clear failed attempts on success
        _login_failures.pop(client_ip, None)

        # Update last login
        data["last_login"] = time.time()
        with open(AUTH_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)

        exp = time.time() + (7 * 24 * 3600)
        jti = secrets.token_hex(16)
        token = _sign_token({"sub": username, "role": "owner", "exp": exp, "jti": jti})

        return {
            "message": "Owner authentication successful.",
            "token": token,
            "role": "owner",
            "username": username
        }

    @staticmethod
    def get_owner_info() -> dict:
        """Public status check: returns only whether owner is initialized without leaking username."""
        return {"initialized": AuthManager.is_owner_initialized()}

    @staticmethod
    def revoke_token(token: str):
        payload = _verify_token(token)
        if payload and payload.get("jti"):
            _revoked_jtis.add(payload["jti"])

    @staticmethod
    def verify_owner_token(
        request: Request,
        credentials: Optional[HTTPAuthorizationCredentials] = Security(security_scheme),
    ) -> dict:
        """
        FastAPI dependency: protects owner-only endpoints.
        Accepts Bearer token or HttpOnly session cookie (with CSRF check on mutations).
        """
        token = None
        used_cookie = False
        if credentials and credentials.credentials:
            token = credentials.credentials
        elif request.cookies.get("sul_owner_session"):
            token = request.cookies.get("sul_owner_session")
            used_cookie = True

        if not token:
            raise HTTPException(
                status_code=401,
                detail="Authentication required. Please log in as the platform owner."
            )

        if used_cookie and request.method in ("POST", "PUT", "DELETE", "PATCH"):
            csrf_cookie = request.cookies.get("sul_csrf_token", "")
            csrf_header = request.headers.get("X-CSRF-Token", "")
            if not csrf_cookie or not csrf_header or not hmac.compare_digest(csrf_cookie, csrf_header):
                raise HTTPException(
                    status_code=403,
                    detail="CSRF validation failed."
                )

        payload = _verify_token(token)
        if not payload or payload.get("role") != "owner":
            raise HTTPException(
                status_code=403,
                detail="Access denied. Only the sole owner can modify platform configurations."
            )

        if payload.get("jti") in _revoked_jtis:
            raise HTTPException(
                status_code=401,
                detail="Session has been logged out. Please sign in again."
            )

        return payload


def check_rate_limit(request: Request):
    """Simple sliding-window rate limiter for public experiment APIs."""
    client_ip = request.client.host if request.client else "unknown"
    now = time.time()
    minute_ago = now - 60

    history = _rate_limits.get(client_ip, [])
    # Filter out requests older than 1 minute
    history = [t for t in history if t > minute_ago]
    if len(history) >= MAX_REQUESTS_PER_MINUTE:
        raise HTTPException(
            status_code=429,
            detail=f"Rate limit exceeded. Maximum {MAX_REQUESTS_PER_MINUTE} requests per minute allowed."
        )
    history.append(now)
    _rate_limits[client_ip] = history
