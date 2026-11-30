import base64
import hashlib
import hmac
import json
import secrets
import time
from typing import Any

from fastapi import Header, HTTPException, Request, status

from app.core.config import settings

SESSION_COOKIE_NAME = "emporio_admin_session"


def _b64encode(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).decode("ascii").rstrip("=")


def _b64decode(value: str) -> bytes:
    return base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))


def verify_admin_password(password: str, encoded_hash: str) -> bool:
    """Verify a password created by scripts/setup-admin.py using scrypt."""
    try:
        algorithm, n, r, p, salt_hex, digest_hex = encoded_hash.split("$", 5)
        if algorithm != "scrypt":
            return False
        expected = bytes.fromhex(digest_hex)
        actual = hashlib.scrypt(
            password.encode("utf-8"),
            salt=bytes.fromhex(salt_hex),
            n=int(n),
            r=int(r),
            p=int(p),
            dklen=len(expected),
        )
        return hmac.compare_digest(actual, expected)
    except (ValueError, TypeError, MemoryError):
        return False


def create_admin_session_token() -> tuple[str, int]:
    if not settings.admin_session_secret:
        raise RuntimeError("ADMIN_SESSION_SECRET não configurado")
    lifetime = max(15, settings.admin_session_minutes) * 60
    payload = {
        "sub": settings.admin_username,
        "exp": int(time.time()) + lifetime,
        "nonce": secrets.token_urlsafe(16),
    }
    payload_bytes = json.dumps(payload, separators=(",", ":")).encode("utf-8")
    encoded_payload = _b64encode(payload_bytes)
    signature = hmac.new(
        settings.admin_session_secret.encode("utf-8"),
        encoded_payload.encode("ascii"),
        hashlib.sha256,
    ).digest()
    return f"{encoded_payload}.{_b64encode(signature)}", lifetime


def verify_admin_session_token(token: str | None) -> dict[str, Any] | None:
    if not token or not settings.admin_session_secret:
        return None
    try:
        encoded_payload, encoded_signature = token.split(".", 1)
        expected_signature = hmac.new(
            settings.admin_session_secret.encode("utf-8"),
            encoded_payload.encode("ascii"),
            hashlib.sha256,
        ).digest()
        supplied_signature = _b64decode(encoded_signature)
        if not hmac.compare_digest(expected_signature, supplied_signature):
            return None
        payload = json.loads(_b64decode(encoded_payload))
        if payload.get("sub") != settings.admin_username:
            return None
        if int(payload.get("exp", 0)) <= int(time.time()):
            return None
        return payload
    except (ValueError, TypeError, json.JSONDecodeError):
        return None


def require_admin_access(
    request: Request,
    x_admin_key: str | None = Header(default=None, alias="X-Admin-Key"),
) -> None:
    """Accept the legacy API key only in development; use browser sessions otherwise."""

    if settings.app_env.strip().lower() == "development" and x_admin_key is not None:
        if settings.admin_api_key and secrets.compare_digest(
            x_admin_key,
            settings.admin_api_key,
        ):
            return

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Chave administrativa inválida",
        )

    session = verify_admin_session_token(
        request.cookies.get(SESSION_COOKIE_NAME)
    )

    if session is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Autenticação administrativa necessária",
        )

    if (
        request.method not in {"GET", "HEAD", "OPTIONS"}
        and request.headers.get("X-Admin-Request") != "1"
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cabeçalho de proteção da sessão ausente.",
        )


# Compatibility alias for any existing imports.
require_admin_key = require_admin_access
