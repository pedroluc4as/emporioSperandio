from fastapi import APIRouter

from app.api import admin, clicks, health, products, store

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(products.router)
api_router.include_router(store.router)
api_router.include_router(clicks.router)
api_router.include_router(admin.router)
