from pydantic import BaseModel, ConfigDict, Field


class AffiliateClickCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    product_id: int | None = Field(default=None, ge=1)
    product_name: str = Field(min_length=1, max_length=220)
    category_name: str | None = Field(default=None, max_length=120)
    platform: str | None = Field(default=None, max_length=100)
    destination_url: str = Field(min_length=1, max_length=2048)
    utm_source: str | None = Field(default=None, max_length=255)
    utm_medium: str | None = Field(default=None, max_length=255)
    utm_campaign: str | None = Field(default=None, max_length=255)