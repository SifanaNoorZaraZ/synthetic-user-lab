import hashlib
import hmac
import os
import secrets
from typing import Optional, Tuple
from uuid import uuid4

_DEV_FALLBACK_SECRET = secrets.token_hex(32)


def _get_signing_secret() -> bytes:
    secret = (
        os.environ.get("BROWSER_TOKEN_SECRET")
        or os.environ.get("OWNER_TOKEN_SECRET")
    )
    if not secret:
        if os.environ.get("RENDER", "").strip().lower() == "true":
            raise RuntimeError(
                "BROWSER_TOKEN_SECRET or OWNER_TOKEN_SECRET must be set in production."
            )
        secret = _DEV_FALLBACK_SECRET
    return secret.encode("utf-8")


def issue_browser_token(browser_id: Optional[str] = None) -> Tuple[str, str]:
    bid = browser_id or uuid4().hex
    sig = hmac.new(_get_signing_secret(), bid.encode("utf-8"), hashlib.sha256).hexdigest()
    return bid, f"{bid}.{sig}"


def verify_browser_token(token: Optional[str]) -> Optional[str]:
    if not token or "." not in token:
        return None
    bid, sig = token.rsplit(".", 1)
    if not bid or not sig:
        return None
    expected = hmac.new(_get_signing_secret(), bid.encode("utf-8"), hashlib.sha256).hexdigest()
    if hmac.compare_digest(sig, expected):
        return bid
    return None
