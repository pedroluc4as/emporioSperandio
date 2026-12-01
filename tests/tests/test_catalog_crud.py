import hashlib
import secrets

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import BigInteger, create_engine, event
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.api import admin as admin_module
from app.core.config import settings
from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models import AffiliateClick, Category, Product, ProductImage, StoreSetting


# SQLite usa INTEGER para gerar IDs automaticamente.
@compiles(BigInteger, "sqlite")
def compile_big_integer(_type, _compiler, **_kwargs):
    return "INTEGER"


TEST_USERNAME = "admin-integracao"
TEST_PASSWORD = "Senha-Teste-Integracao-123"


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
    engine = create_engine(
        "sqlite+pysqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    @event.listens_for(engine, "connect")
    def enable_foreign_keys(connection, _record):
        cursor = connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    Base.metadata.create_all(bind=engine)

    TestSessionLocal = sessionmaker(
        bind=engine,
        autoflush=False,
        autocommit=False,
        expire_on_commit=False,
    )

    def override_get_db():
        db = TestSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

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

    app.dependency_overrides.pop(get_db, None)

    with admin_module._LOGIN_LOCK:
        admin_module._LOGIN_FAILURES.clear()

    Base.metadata.drop_all(bind=engine)
    engine.dispose()


def authenticate(client):
    response = client.post(
        "/api/v1/admin/login",
        json={
            "username": TEST_USERNAME,
            "password": TEST_PASSWORD,
        },
    )

    assert response.status_code == 200

    return {"X-Admin-Request": "1"}


def product_payload(**overrides):
    data = {
        "product_type": "PHYSICAL",
        "name": "Teclado Mecânico Teste",
        "price": "199.90",
        "affiliate_url": "https://loja.example/teclado",
    }

    data.update(overrides)
    return data


def create_product(client, headers, **overrides):
    response = client.post(
        "/api/v1/products",
        headers=headers,
        json=product_payload(**overrides),
    )

    assert response.status_code == 201, response.text

    return response.json()


def test_create_product_and_show_in_public_catalog(client):
    headers = authenticate(client)

    created = create_product(client, headers)

    assert created["name"] == "Teclado Mecânico Teste"

    response = client.get("/api/v1/products")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == created["id"]


def test_update_product_and_replace_gallery(client):
    headers = authenticate(client)

    created = create_product(
        client,
        headers,
        images=[
            {
                "image_url": "https://images.example/antiga.jpg",
                "position": 1,
            }
        ],
    )

    response = client.patch(
        f"/api/v1/products/{created['id']}",
        headers=headers,
        json={
            "name": "Teclado Atualizado",
            "images": [
                {
                    "image_url": "https://images.example/nova-1.jpg",
                    "position": 1,
                },
                {
                    "image_url": "https://images.example/nova-2.jpg",
                    "position": 2,
                },
            ],
        },
    )

    assert response.status_code == 200, response.text

    updated = response.json()

    assert updated["name"] == "Teclado Atualizado"
    assert updated["images"] == [
        "https://images.example/nova-1.jpg",
        "https://images.example/nova-2.jpg",
    ]


def test_patch_without_images_preserves_gallery(client):
    headers = authenticate(client)

    created = create_product(
        client,
        headers,
        images=[
            {
                "image_url": "https://images.example/capa.jpg",
                "position": 1,
            }
        ],
    )

    response = client.patch(
        f"/api/v1/products/{created['id']}",
        headers=headers,
        json={"name": "Nome Alterado"},
    )

    assert response.status_code == 200, response.text
    assert response.json()["images"] == [
        "https://images.example/capa.jpg"
    ]


def test_delete_product_removes_it_from_catalog(client):
    headers = authenticate(client)

    created = create_product(client, headers)

    response = client.delete(
        f"/api/v1/products/{created['id']}",
        headers=headers,
    )

    assert response.status_code == 204

    catalog = client.get("/api/v1/products")

    assert catalog.status_code == 200
    assert catalog.json() == []


def test_create_category(client):
    headers = authenticate(client)

    response = client.post(
        "/api/v1/admin/categories",
        headers=headers,
        json={"name": "Periféricos"},
    )

    assert response.status_code == 201, response.text
    assert response.json()["name"] == "Periféricos"
    assert response.json()["slug"] == "perifericos"


def test_duplicate_category_returns_conflict(client):
    headers = authenticate(client)

    first = client.post(
        "/api/v1/admin/categories",
        headers=headers,
        json={"name": "Periféricos"},
    )

    assert first.status_code == 201

    second = client.post(
        "/api/v1/admin/categories",
        headers=headers,
        json={"name": "Periféricos"},
    )

    assert second.status_code == 409