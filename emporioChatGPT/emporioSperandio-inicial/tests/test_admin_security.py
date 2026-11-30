import hashlib
import secrets

import pytest
from fastapi.testclient import TestClient

from app.api import admin as admin_module
from app.core.config import settings
from app.main import app


TEST_USERNAME = "admin-teste"
TEST_PASSWORD = "Senha-Forte-de-Teste-123"


def create_test_password_hash(password: str) -> str:
    salt = secrets.token_bytes(16)
    n, r, p = 16384, 8, 1

    digest = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=n,
        r=r,
        p=p,
        dklen=64,
    )

    return f"scrypt${n}${r}${p}${salt.hex()}${digest.hex()}"


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(settings, "app_env", "development")
    monkeypatch.setattr(settings, "admin_username", TEST_USERNAME)
    monkeypatch.setattr(
        settings,
        "admin_password_hash",
        create_test_password_hash(TEST_PASSWORD),
    )
    monkeypatch.setattr(
        settings,
        "admin_session_secret",
        secrets.token_urlsafe(48),
    )
    monkeypatch.setattr(settings, "admin_cookie_secure", False)
    monkeypatch.setattr(settings, "admin_api_key", "")

    with admin_module._LOGIN_LOCK:
        admin_module._LOGIN_FAILURES.clear()

    with TestClient(app) as test_client:
        yield test_client

    with admin_module._LOGIN_LOCK:
        admin_module._LOGIN_FAILURES.clear()


def login(client: TestClient):
    return client.post(
        "/api/v1/admin/login",
        json={
            "username": TEST_USERNAME,
            "password": TEST_PASSWORD,
        },
    )


def test_admin_dashboard_rejects_unauthenticated_access(client):
    response = client.get("/api/v1/admin/dashboard")

    assert response.status_code == 401


def test_admin_products_rejects_unauthenticated_access(client):
    response = client.get("/api/v1/admin/products")

    assert response.status_code == 401


def test_admin_category_creation_rejects_unauthenticated_access(client):
    response = client.post(
        "/api/v1/admin/categories",
        json={"name": "Categoria de teste"},
    )

    assert response.status_code == 401


def test_login_rejects_wrong_password(client):
    response = client.post(
        "/api/v1/admin/login",
        json={
            "username": TEST_USERNAME,
            "password": "senha-incorreta",
        },
    )

    assert response.status_code == 401
    assert "set-cookie" not in response.headers


def test_successful_login_creates_valid_session(client):
    response = login(client)

    assert response.status_code == 200
    assert response.json()["authenticated"] is True
    assert response.json()["username"] == TEST_USERNAME

    cookie = response.headers.get("set-cookie", "").lower()

    assert "httponly" in cookie
    assert "samesite=strict" in cookie

    session_response = client.get("/api/v1/admin/session")

    assert session_response.status_code == 200
    assert session_response.json()["authenticated"] is True


def test_mutating_request_requires_protection_header(client):
    response = login(client)

    assert response.status_code == 200

    response = client.post(
        "/api/v1/admin/categories",
        json={"name": "Categoria de teste"},
    )

    assert response.status_code == 403


def test_logout_ends_session(client):
    response = login(client)

    assert response.status_code == 200

    logout_response = client.post("/api/v1/admin/logout")

    assert logout_response.status_code == 200
    assert logout_response.json()["authenticated"] is False

    session_response = client.get("/api/v1/admin/session")

    assert session_response.status_code == 401