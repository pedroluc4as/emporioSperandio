import re
import threading
import time
import unicodedata
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.core.security import (
    SESSION_COOKIE_NAME,
    create_admin_session_token,
    require_admin_access,
    verify_admin_password,
)
from app.db.session import get_db
from app.models import AffiliateClick, Category, Product
from app.api.products import serialize_product

router = APIRouter(prefix="/admin", tags=["Admin"])

_LOGIN_FAILURES: dict[str, list[float]] = {}
_LOGIN_LOCK = threading.Lock()
_MAX_LOGIN_FAILURES = 5
_LOGIN_WINDOW_SECONDS = 900


class AdminLogin(BaseModel):
    username: str = Field(min_length=1, max_length=120)
    password: str = Field(min_length=1, max_length=256)


class CategoryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    parent_id: int | None = None


def _slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value)
    ascii_value = normalized.encode("ascii", "ignore").decode("ascii").lower()
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", ascii_value)).strip("-")[:140]


def _is_rate_limited(client_ip: str) -> bool:
    now = time.time()
    with _LOGIN_LOCK:
        recent = [stamp for stamp in _LOGIN_FAILURES.get(client_ip, []) if now - stamp < _LOGIN_WINDOW_SECONDS]
        _LOGIN_FAILURES[client_ip] = recent
        return len(recent) >= _MAX_LOGIN_FAILURES


def _record_login_failure(client_ip: str) -> None:
    now = time.time()
    with _LOGIN_LOCK:
        recent = [stamp for stamp in _LOGIN_FAILURES.get(client_ip, []) if now - stamp < _LOGIN_WINDOW_SECONDS]
        recent.append(now)
        _LOGIN_FAILURES[client_ip] = recent


def _clear_login_failures(client_ip: str) -> None:
    with _LOGIN_LOCK:
        _LOGIN_FAILURES.pop(client_ip, None)


@router.post("/login", summary="Inicia sessão administrativa")
def login(payload: AdminLogin, request: Request, response: Response) -> dict:
    client_ip = request.client.host if request.client else "unknown"
    if _is_rate_limited(client_ip):
        raise HTTPException(status_code=429, detail="Muitas tentativas. Aguarde 15 minutos e tente novamente.")

    if not settings.admin_password_hash or not settings.admin_session_secret:
        raise HTTPException(
            status_code=503,
            detail="Acesso administrativo ainda não configurado. Execute scripts/setup-admin.py.",
        )

    valid_user = payload.username == settings.admin_username
    valid_password = verify_admin_password(payload.password, settings.admin_password_hash)
    if not (valid_user and valid_password):
        _record_login_failure(client_ip)
        raise HTTPException(status_code=401, detail="Usuário ou senha inválidos.")

    _clear_login_failures(client_ip)
    token, lifetime = create_admin_session_token()
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        max_age=lifetime,
        httponly=True,
        secure=settings.admin_cookie_secure,
        samesite="strict",
        path="/",
    )
    return {"authenticated": True, "username": settings.admin_username}


@router.get("/session", summary="Verifica a sessão administrativa")
def session_status(_: None = Depends(require_admin_access)) -> dict:
    return {"authenticated": True, "username": settings.admin_username}


@router.post("/logout", summary="Encerra a sessão administrativa")
def logout(response: Response) -> dict:
    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        path="/",
        httponly=True,
        secure=settings.admin_cookie_secure,
        samesite="strict",
    )
    return {"authenticated": False}


@router.get("/dashboard", summary="Indicadores gerais do painel")
def dashboard(
    db: Session = Depends(get_db),
    _: None = Depends(require_admin_access),
) -> dict:
    total_products = db.scalar(select(func.count(Product.id))) or 0
    active_products = db.scalar(select(func.count(Product.id)).where(Product.is_active.is_(True))) or 0
    featured_products = db.scalar(select(func.count(Product.id)).where(Product.is_featured.is_(True))) or 0
    total_clicks = db.scalar(select(func.count(AffiliateClick.id))) or 0
    recent_clicks = db.scalar(
        select(func.count(AffiliateClick.id)).where(
            AffiliateClick.created_at >= datetime.now() - timedelta(days=30)
        )
    ) or 0
    return {
        "total_products": total_products,
        "active_products": active_products,
        "featured_products": featured_products,
        "total_clicks": total_clicks,
        "clicks_last_30_days": recent_clicks,
    }


@router.get("/products", summary="Lista todos os produtos para administração")
def admin_products(
    db: Session = Depends(get_db),
    _: None = Depends(require_admin_access),
) -> list[dict]:
    statement = (
        select(Product)
        .options(
            selectinload(Product.category),
            selectinload(Product.subcategory),
            selectinload(Product.images),
        )
        .order_by(Product.sort_order.asc(), Product.id.desc())
    )
    return [serialize_product(product) for product in db.scalars(statement).all()]


@router.get("/categories", summary="Lista categorias para o painel")
def admin_categories(
    db: Session = Depends(get_db),
    _: None = Depends(require_admin_access),
) -> list[dict]:
    rows = db.scalars(select(Category).order_by(Category.name.asc())).all()
    return [
        {"id": row.id, "name": row.name, "slug": row.slug, "parent_id": row.parent_id, "active": row.is_active}
        for row in rows
    ]


@router.post("/categories", status_code=status.HTTP_201_CREATED, summary="Cria uma categoria")
def create_category(
    payload: CategoryCreate,
    db: Session = Depends(get_db),
    _: None = Depends(require_admin_access),
) -> dict:
    name = payload.name.strip()
    slug = _slugify(name)
    if not slug:
        raise HTTPException(status_code=422, detail="Informe um nome de categoria válido.")
    if payload.parent_id is not None and db.get(Category, payload.parent_id) is None:
        raise HTTPException(status_code=404, detail="Categoria principal não encontrada.")

    category = Category(name=name, slug=slug, parent_id=payload.parent_id, is_active=True)
    db.add(category)
    try:
        db.commit()
        db.refresh(category)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Já existe uma categoria com esse nome ou identificador.") from exc
    return {"id": category.id, "name": category.name, "slug": category.slug, "parent_id": category.parent_id, "active": category.is_active}
