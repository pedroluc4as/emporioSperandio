from datetime import date
from decimal import Decimal
from urllib.parse import urlsplit

from pydantic import BaseModel, Field, field_validator


def validate_http_url(value: str) -> str:
    value = value.strip()

    try:
        parsed = urlsplit(value)
        _ = parsed.port
    except ValueError as exc:
        raise ValueError("Informe uma URL válida.") from exc

    if (
        parsed.scheme.lower() not in {"http", "https"}
        or not parsed.hostname
        or parsed.username is not None
        or parsed.password is not None
    ):
        raise ValueError("A URL precisa usar HTTP ou HTTPS e ter um endereço válido.")

    return value


class ProductImageInput(BaseModel):
    image_url: str = Field(min_length=1, max_length=2048)
    position: int = Field(default=1, ge=1)
    alt_text: str | None = Field(default=None, max_length=220)

    @field_validator("image_url")
    @classmethod
    def validate_image_url(cls, value: str) -> str:
        return validate_http_url(value)


class ProductCreate(BaseModel):
    product_type: str = Field(default="PHYSICAL", min_length=1, max_length=20)
    platform: str | None = Field(default=None, max_length=100)
    category_id: int | None = Field(default=None, ge=1)
    subcategory_id: int | None = Field(default=None, ge=1)
    name: str = Field(min_length=1, max_length=220)
    description: str | None = None
    price: Decimal = Field(ge=0)
    promotional_price: Decimal | None = Field(default=None, ge=0)
    coupon: str | None = Field(default=None, max_length=100)
    offer_valid_until: date | None = None
    affiliate_url: str = Field(min_length=1, max_length=2048)
    button_text: str | None = Field(default=None, max_length=80)
    video_url: str | None = Field(default=None, max_length=2048)
    is_active: bool = True
    sort_order: int = 9999
    is_featured: bool = False
    images: list[ProductImageInput] = Field(default_factory=list, max_length=8)

    @field_validator("affiliate_url")
    @classmethod
    def validate_affiliate_url(cls, value: str) -> str:
        return validate_http_url(value)

    @field_validator("video_url")
    @classmethod
    def validate_video_url(cls, value: str | None) -> str | None:
        if value is None or not value.strip():
            return None
        return validate_http_url(value)


class ProductUpdate(BaseModel):
    product_type: str | None = Field(default=None, min_length=1, max_length=20)
    platform: str | None = Field(default=None, max_length=100)
    category_id: int | None = Field(default=None, ge=1)
    subcategory_id: int | None = Field(default=None, ge=1)
    name: str | None = Field(default=None, min_length=1, max_length=220)
    description: str | None = None
    price: Decimal | None = Field(default=None, ge=0)
    promotional_price: Decimal | None = Field(default=None, ge=0)
    coupon: str | None = Field(default=None, max_length=100)
    offer_valid_until: date | None = None
    affiliate_url: str | None = Field(default=None, min_length=1, max_length=2048)
    button_text: str | None = Field(default=None, max_length=80)
    video_url: str | None = Field(default=None, max_length=2048)
    is_active: bool | None = None
    sort_order: int | None = None
    is_featured: bool | None = None
    images: list[ProductImageInput] | None = Field(default=None, max_length=8)

    @field_validator("affiliate_url")
    @classmethod
    def validate_affiliate_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return validate_http_url(value)

    @field_validator("video_url")
    @classmethod
    def validate_video_url(cls, value: str | None) -> str | None:
        if value is None or not value.strip():
            return None
        return validate_http_url(value)