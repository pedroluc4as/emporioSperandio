from datetime import date
from decimal import Decimal

from pydantic import BaseModel, Field


class ProductImageInput(BaseModel):
    image_url: str = Field(min_length=1)
    position: int = Field(default=1, ge=1)
    alt_text: str | None = None


class ProductCreate(BaseModel):
    product_type: str = "PHYSICAL"
    platform: str | None = None
    category_id: int | None = None
    subcategory_id: int | None = None
    name: str = Field(min_length=1, max_length=220)
    description: str | None = None
    price: Decimal = Field(ge=0)
    promotional_price: Decimal | None = Field(default=None, ge=0)
    coupon: str | None = None
    offer_valid_until: date | None = None
    affiliate_url: str = Field(min_length=1)
    button_text: str | None = None
    video_url: str | None = None
    is_active: bool = True
    sort_order: int = 9999
    is_featured: bool = False
    images: list[ProductImageInput] = Field(default_factory=list)


class ProductUpdate(BaseModel):
    product_type: str | None = None
    platform: str | None = None
    category_id: int | None = None
    subcategory_id: int | None = None
    name: str | None = None
    description: str | None = None
    price: Decimal | None = Field(default=None, ge=0)
    promotional_price: Decimal | None = Field(default=None, ge=0)
    coupon: str | None = None
    offer_valid_until: date | None = None
    affiliate_url: str | None = None
    button_text: str | None = None
    video_url: str | None = None
    is_active: bool | None = None
    sort_order: int | None = None
    is_featured: bool | None = None
    images: list[ProductImageInput] | None = None
