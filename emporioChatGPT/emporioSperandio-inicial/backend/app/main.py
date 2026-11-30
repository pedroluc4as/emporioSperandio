from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.api.router import api_router
from app.core.config import settings


DOCS_ENABLED = settings.app_env.strip().lower() == "development"

app = FastAPI(
    title=settings.app_name,
    description="API do Empório Sperandio.",
    version="0.1.0",
    docs_url="/docs" if DOCS_ENABLED else None,
    redoc_url="/redoc" if DOCS_ENABLED else None,
    openapi_url="/openapi.json" if DOCS_ENABLED else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Admin-Key"],
)

app.include_router(api_router, prefix="/api/v1")


FRONTEND_DIR = Path(__file__).resolve().parents[2] / "frontend"
FRONTEND_INDEX = FRONTEND_DIR / "index.html"
ADMIN_INDEX = FRONTEND_DIR / "admin" / "index.html"

app.mount(
    "/admin-assets",
    StaticFiles(directory=FRONTEND_DIR / "admin" / "assets"),
    name="admin-assets",
)


@app.get("/", tags=["Frontend"], include_in_schema=False)
def storefront() -> FileResponse:
    return FileResponse(FRONTEND_INDEX, media_type="text/html")


@app.get("/admin", tags=["Admin UI"], include_in_schema=False)
def admin_panel() -> FileResponse:
    return FileResponse(ADMIN_INDEX, media_type="text/html")


@app.get("/api-status", tags=["Root"])
def api_status() -> dict[str, str]:
    result = {
        "project": "Empório Sperandio",
        "status": "running",
    }

    if DOCS_ENABLED:
        result["api_docs"] = "/docs"

    return result