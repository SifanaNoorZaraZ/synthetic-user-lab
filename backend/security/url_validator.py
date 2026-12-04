"""
Backend URL & SSRF Protection Validator
Validates user-supplied URLs before Playwright navigation.
"""
import ipaddress
import os
import socket
from typing import Iterable
from urllib.parse import urlparse


class URLSecurityError(ValueError):
    """Raised when a URL fails scheme, hostname, or SSRF IP policy checks."""


_METADATA_HOSTNAMES = {
    "metadata.google.internal",
    "metadata.goog",
    "169.254.169.254",
    "100.100.100.200",
    "fd00:ec2::254",
}

_LOCAL_DEV_DEFAULT_TARGETS = {
    ("127.0.0.1", 5500),
    ("localhost", 5500),
}


def is_production_mode() -> bool:
    """
    Detect whether the backend is running in a production environment.
    Production flags (RENDER / ENVIRONMENT=production) ALWAYS take precedence
    and cannot be overridden by ALLOW_LOCAL_TEST_TARGETS.
    """
    if os.getenv("RENDER", "").strip():
        return True
    if os.getenv("ENVIRONMENT", "").strip().lower() == "production":
        return True

    override = os.getenv("ALLOW_LOCAL_TEST_TARGETS", "").strip().lower()
    if override == "false":
        return True
    return False


def _get_allowed_local_targets() -> set[tuple[str, int]]:
    if is_production_mode():
        return set()

    allowed = set(_LOCAL_DEV_DEFAULT_TARGETS)
    extra = os.getenv("LOCAL_TEST_ALLOWLIST", "").strip()
    if extra:
        for item in extra.split(","):
            entry = item.strip().lower()
            if not entry:
                continue
            if ":" in entry:
                host, _, port_str = entry.rpartition(":")
                if host and port_str.isdigit():
                    allowed.add((host, int(port_str)))
    return allowed


def _is_forbidden_ip(ip_obj: ipaddress.IPv4Address | ipaddress.IPv6Address) -> bool:
    if isinstance(ip_obj, ipaddress.IPv6Address):
        if ip_obj.ipv4_mapped:
            ip_obj = ip_obj.ipv4_mapped
        else:
            if getattr(ip_obj, "sixtofour", None) and _is_forbidden_ip(ip_obj.sixtofour):
                return True
            teredo = getattr(ip_obj, "teredo", None)
            if teredo and (_is_forbidden_ip(teredo[0]) or _is_forbidden_ip(teredo[1])):
                return True

    return (
        ip_obj.is_private
        or ip_obj.is_loopback
        or ip_obj.is_link_local
        or ip_obj.is_multicast
        or ip_obj.is_reserved
        or ip_obj.is_unspecified
        or not ip_obj.is_global
    )


def _resolve_host_ips(hostname: str, port: int) -> list[ipaddress.IPv4Address | ipaddress.IPv6Address]:
    try:
        addr_info = socket.getaddrinfo(hostname, port, type=socket.SOCK_STREAM)
    except socket.gaierror as exc:
        raise URLSecurityError(f"Could not resolve hostname '{hostname}'.") from exc

    ips: list[ipaddress.IPv4Address | ipaddress.IPv6Address] = []
    seen: set[str] = set()
    for _, _, _, _, sockaddr in addr_info:
        raw_ip = sockaddr[0].split("%")[0]
        if raw_ip in seen:
            continue
        seen.add(raw_ip)
        try:
            ips.append(ipaddress.ip_address(raw_ip))
        except ValueError as exc:
            raise URLSecurityError(f"Invalid resolved IP address for '{hostname}'.") from exc

    if not ips:
        raise URLSecurityError(f"Hostname '{hostname}' did not resolve to any IP address.")
    return ips


def validate_public_url(
    url: str,
    resolver=_resolve_host_ips,
    allowed_schemes: tuple[str, ...] = ("http", "https"),
    allow_local_dev: bool = True,
) -> tuple[str, list[str]]:
    """
    Validate a user-supplied URL for allowed scheme and SSRF safety.

    Returns (normalized_url, resolved_ip_strings) if allowed; raises URLSecurityError otherwise.
    """
    if not isinstance(url, str) or not url.strip():
        raise URLSecurityError("URL must be a non-empty string.")

    clean_url = url.strip()
    parsed = urlparse(clean_url)
    scheme = (parsed.scheme or "").lower()

    if scheme not in allowed_schemes:
        allowed_desc = "/".join(f"{s}://" for s in allowed_schemes)
        raise URLSecurityError(f"Only {allowed_desc} URLs are supported.")

    if parsed.username or parsed.password:
        raise URLSecurityError("URLs containing embedded credentials are not allowed.")

    hostname = (parsed.hostname or "").strip().lower().rstrip(".")
    if not hostname:
        raise URLSecurityError("URL must include a valid hostname.")

    port = parsed.port if parsed.port is not None else (443 if scheme in ("https", "wss") else 80)

    # Always block cloud metadata hostnames
    if hostname in _METADATA_HOSTNAMES:
        raise URLSecurityError(f"Access to metadata host '{hostname}' is forbidden.")

    # Explicit local development allowlist for HTTP CampusConnect demo (never allowed in production or for WebSockets)
    allowed_local_targets = _get_allowed_local_targets() if allow_local_dev else set()
    is_allowlisted_local = (hostname, port) in allowed_local_targets

    if not is_allowlisted_local and hostname in ("localhost", "localhost.localdomain"):
        raise URLSecurityError(
            "Localhost targets are blocked outside explicit development allowlists."
        )

    # If hostname is an IP literal, validate immediately
    try:
        literal_ip = ipaddress.ip_address(hostname)
        if _is_forbidden_ip(literal_ip) and not is_allowlisted_local:
            raise URLSecurityError(
                f"Access to non-public IP address '{hostname}' is forbidden."
            )
        return clean_url, [str(literal_ip)]
    except ValueError:
        pass

    try:
        resolved_ips = resolver(hostname, port)
    except socket.gaierror as exc:
        raise URLSecurityError(f"Could not resolve hostname '{hostname}'.") from exc
    for ip_obj in resolved_ips:
        if _is_forbidden_ip(ip_obj) and not is_allowlisted_local:
            raise URLSecurityError(
                f"Target '{hostname}' resolved to restricted IP '{ip_obj}'."
            )

    return clean_url, [str(ip_obj) for ip_obj in resolved_ips]


def check_navigation_target(
    url: str,
    initial_ips: Iterable[str] | None = None,
    resolver=_resolve_host_ips,
    allowed_schemes: tuple[str, ...] = ("http", "https"),
    allow_local_dev: bool = True,
) -> tuple[str, list[str]]:
    """
    Re-validate navigation/redirect/WebSocket targets and verify DNS resolution consistency
    to mitigate redirect-based SSRF and DNS rebinding.
    """
    clean_url, resolved_ips = validate_public_url(
        url,
        resolver=resolver,
        allowed_schemes=allowed_schemes,
        allow_local_dev=allow_local_dev,
    )
    if initial_ips is not None:
        initial_set = set(initial_ips)
        if not any(ip in initial_set for ip in resolved_ips):
            raise URLSecurityError(
                "Navigation aborted due to unexpected DNS IP change (possible DNS rebinding)."
            )
    return clean_url, resolved_ips


def validate_websocket_url(
    url: str,
    initial_ips: Iterable[str] | None = None,
    resolver=_resolve_host_ips,
) -> tuple[str, list[str]]:
    """
    Validate ws:// and wss:// WebSocket targets against SSRF and DNS rebinding rules.
    Local/loopback/private/metadata destinations are strictly blocked even in dev mode.
    """
    return check_navigation_target(
        url,
        initial_ips=initial_ips,
        resolver=resolver,
        allowed_schemes=("ws", "wss"),
        allow_local_dev=False,
    )
