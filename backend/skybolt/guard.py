"""Keeps other websites, opened in a browser that can reach Skybolt, from using the API. This is not a login.

- Host: a site can point its own domain name at our address ("DNS rebinding") and then read the API as if it were ours.
  So only names we know are answered. IP addresses are always fine, because that trick needs a name.
- Origin: browsers send it with every cross-site write. It must be the same host and port as the request itself.
  Scripts and curl send no Origin and are not affected."""
import ipaddress
from urllib.parse import urlsplit

from starlette.datastructures import Headers
from starlette.responses import JSONResponse

from .config import Settings

SAFE_METHODS = ("GET", "HEAD", "OPTIONS")


def _hostname(netloc: str) -> str:
    try:
        return (urlsplit("//" + netloc).hostname or "").rstrip(".")
    except ValueError:
        return ""


def _is_ip(name: str) -> bool:
    try:
        ipaddress.ip_address(name)
        return True
    except ValueError:
        return False


class SameSiteOnly:
    def __init__(self, app, settings: Settings):
        self.app = app
        self.names = {"localhost", settings.host.lower(), *(h.lower() for h in settings.allowed_hosts)}

    def _refusal(self, method: str, headers: Headers) -> str | None:
        host = headers.get("host", "")
        name = _hostname(host)
        if name not in self.names and not _is_ip(name):
            return "unknown host name (add it to SKYBOLT_ALLOWED_HOSTS if it is yours)"
        origin = headers.get("origin")
        if method not in SAFE_METHODS and origin is not None and origin.partition("://")[2].lower() != host.lower():
            return "requests from other websites are not allowed"
        return None

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http":
            problem = self._refusal(scope["method"], Headers(scope=scope))
            if problem:
                return await JSONResponse({"detail": problem}, 403)(scope, receive, send)
        await self.app(scope, receive, send)
