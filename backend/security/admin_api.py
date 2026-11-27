"""
Protected Admin Endpoints
Exclusive to authenticated platform owner
"""
import os
import json
import time
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Body
from pydantic import BaseModel, Field

from backend.security.auth_manager import AuthManager, SETTINGS_FILE, PROJECT_ROOT

router = APIRouter(prefix="/admin", tags=["admin"])


class OwnerSetupRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=8)


class OwnerLoginRequest(BaseModel):
    username: str
    password: str


class PlatformSettings(BaseModel):
    platform_name: str = "Synthetic User Lab"
    model_version: str = "gemini-2.5-flash-lite"
    public_experiments_enabled: bool = True
    max_steps_default: int = 5
    default_test_site: str = "http://127.0.0.1:5500/"
    maintenance_mode: bool = False
    rate_limit_per_minute: int = 40
    public_website_url: str = ""
    allowed_origins: list[str] = []
    reviewer_demo_enabled: bool = True


def _load_settings() -> dict:
    default_settings = PlatformSettings().model_dump()
    if not SETTINGS_FILE.exists():
        return default_settings
    try:
        with open(SETTINGS_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
            return {**default_settings, **data}
    except Exception:
        return default_settings


def _save_settings(settings: dict):
    SETTINGS_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(SETTINGS_FILE, "w", encoding="utf-8") as f:
        json.dump(settings, f, indent=2)


@router.get("/status")
def get_admin_status():
    """Returns initialization state of the platform owner."""
    info = AuthManager.get_owner_info()
    return {
        "owner_configured": info["initialized"],
        "owner_username": info["username"],
        "auth_type": "PBKDF2-HMAC-SHA256 Bearer Token",
        "timestamp": time.time()
    }


@router.post("/setup")
def setup_owner(req: OwnerSetupRequest):
    """
    Initializes the sole platform owner credentials.
    Can only be performed once to guarantee sole ownership.
    """
    return AuthManager.setup_owner(req.username, req.password)


@router.post("/login")
def login_owner(req: OwnerLoginRequest):
    """Authenticates the platform owner and issues a 7-day bearer token."""
    return AuthManager.authenticate_owner(req.username, req.password)


@router.get("/verify")
def verify_token(owner=Depends(AuthManager.verify_owner_token)):
    """Verifies that the provided token belongs to the authenticated sole owner."""
    return {
        "valid": True,
        "authenticated": True,
        "role": "owner",
        "username": owner.get("sub"),
        "expires_at": owner.get("exp"),
        "server_time": time.time()
    }


@router.get("/analytics")
def get_admin_analytics(owner=Depends(AuthManager.verify_owner_token)):
    """
    Comprehensive administrative telemetry for the authenticated owner:
    Total runs, error metrics, storage utilization, and agent activity.
    """
    results_file = PROJECT_ROOT / "data" / "experiment_results.json"
    results = []
    if results_file.exists():
        try:
            with open(results_file, "r", encoding="utf-8") as f:
                results = json.load(f)
        except Exception:
            pass

    distinct_personas = set()
    distinct_experiments = set()
    total_successful_actions = 0
    total_failed_actions = 0

    for r in results:
        try:
            exp = r.get("experiment", {}) or {}
            agent_results = exp.get("agent_results") or {}
            persona_obj = agent_results.get("persona") or {}
            pid = (persona_obj.get("id") if isinstance(persona_obj, dict) else None) or exp.get("persona_id")
            if pid:
                distinct_personas.add(pid)
            eid = exp.get("experiment_id")
            if eid:
                distinct_experiments.add(eid)
            eval_data = exp.get("evaluation") or {}
            total_successful_actions += eval_data.get("successful_actions", 0) or 0
            total_failed_actions += eval_data.get("failed_actions", 0) or 0
        except Exception:
            continue

    disk_bytes = results_file.stat().st_size if results_file.exists() else 0
    disk_formatted = (
        f"{disk_bytes / 1024 / 1024:.2f} MB" if disk_bytes > 1024 * 1024
        else f"{disk_bytes / 1024:.1f} KB" if disk_bytes > 1024
        else f"{disk_bytes} B"
    )

    # Distinct URLs tested
    distinct_urls = set()
    for r in results:
        exp = r.get("experiment", {})
        url = (
            exp.get("agent_results", {}).get("task")
            or (exp.get("batch_metadata") or {}).get("url")
        )
        if url:
            distinct_urls.add(url)

    # Distribution by experiment id
    distribution: dict = {}
    for r in results:
        eid = r.get("experiment", {}).get("experiment_id", "unknown")
        distribution[eid] = distribution.get(eid, 0) + 1

    # Recent runs (last 5)
    recent_runs = results[-5:][::-1] if results else []

    # Rate limiter info
    try:
        from backend.security.auth_manager import _rate_limits
        active_ips = len(_rate_limits)
    except Exception:
        active_ips = 0

    return {
        "status": "Healthy",
        "total_stored_runs": len(results),
        "total_actions_logged": total_successful_actions + total_failed_actions,
        "total_successful_actions": total_successful_actions,
        "total_failed_actions": total_failed_actions,
        "unique_urls_tested": len(distinct_urls),
        "distribution": distribution,
        "recent_runs": recent_runs,
        "storage_size_bytes": disk_bytes,
        "storage_size_formatted": disk_formatted,
        "security_mode": "Strict Owner-Only Administrative Access",
        "active_owner": owner.get("sub"),
        "rate_limiting": {
            "active_tracked_ips": active_ips,
            "window_seconds": 60
        },
        "system_status": "Healthy",
        "current_time": time.time()
    }


@router.get("/settings")
def get_settings(owner=Depends(AuthManager.verify_owner_token)):
    """Fetches editable platform settings (owner only)."""
    settings = _load_settings()
    return {"platform": settings}


@router.post("/settings")
def update_settings(settings: PlatformSettings, owner=Depends(AuthManager.verify_owner_token)):
    """Saves updated platform settings (owner only)."""
    data = settings.model_dump()
    _save_settings(data)
    return {"message": "Platform settings updated successfully.", "platform": data}
