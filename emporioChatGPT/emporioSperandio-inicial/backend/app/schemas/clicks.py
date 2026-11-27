from pydantic import BaseModel, Field


class AffiliateClickCreate(BaseModel):
    product_id: int | None = None
    product_name: str = Field(min_length=1, max_length=220)
    category_name: str | None = None
    platform: str | None = None
    destination_url: str = Field(min_length=1)
    utm_source: str | None = None
    utm_medium: str | None = None
    utm_campaign: str | None = None
