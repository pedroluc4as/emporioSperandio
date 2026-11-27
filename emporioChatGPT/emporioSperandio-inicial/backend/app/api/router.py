from fastapi import APIRouter

from app.api import health, products, store

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(products.router)
api_router.include_router(store.router)
