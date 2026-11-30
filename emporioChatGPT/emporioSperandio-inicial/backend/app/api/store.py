from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import StoreSetting

router = APIRouter(prefix="/store", tags=["Store"])

PUBLIC_SETTING_KEYS = frozenset({
    "store_name",
    "site_title",
    "site_description",
    "store_active",
    "maintenance_message",
    "logo_url",
    "instagram",
    "facebook",
    "tiktok",
    "facebook_pixel",
    "google_analytics",
    "google_ads",
    "primary_color",
    "secondary_color",
    "brand_black",
    "brand_gray",
    "brand_white",
    "brand_font",
    "body_font",
    "banner_url",
    "banner_link",
    "banner_tag",
    "banner_title",
    "banner_subtitle",
    "top_message",
    "top_bar_color",
    "cnpj",
    "address",
    "email",
    "whatsapp",
    "telegram",
    "floating_channel_button",
    "affiliate_disclosure",
    "price_notice",
    "product_button_text",
})


@router.get("/settings", summary="Obtém as configurações públicas da loja")
def get_public_settings(db: Session = Depends(get_db)) -> dict[str, str | None]:
    statement = (
        select(StoreSetting)
        .where(StoreSetting.setting_key.in_(PUBLIC_SETTING_KEYS))
        .order_by(StoreSetting.setting_key)
    )

    rows = db.scalars(statement).all()

    return {
        row.setting_key: row.setting_value
        for row in rows
    }