from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.entities import AffiliateClick, Product
from app.schemas.clicks import AffiliateClickCreate


router = APIRouter(prefix="/clicks", tags=["Affiliate clicks"])


@router.post("", status_code=status.HTTP_201_CREATED)
def register_click(
    payload: AffiliateClickCreate,
    request: Request,
    db: Session = Depends(get_db),
) -> dict:
    product_name = payload.product_name.strip()
    if not product_name:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="O nome do produto não pode ficar vazio.",
        )


    try:
        parsed_url = urlsplit(payload.destination_url)

        valid_url = (
            parsed_url.scheme.lower() in {"http", "https"}
            and bool(parsed_url.hostname)
        )
        # Acessar a porta também valida valores inválidos.
        _ = parsed_url.port

    except ValueError:
        valid_url = False

    if not valid_url:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="O link de destino precisa ser uma URL HTTP ou HTTPS válida.",
        )
   
    if payload.product_id is not None:
        product = db.get(Product, payload.product_id)
        if product is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Produto não encontrado.",
            )

    click = AffiliateClick(
        product_id=payload.product_id,
        product_name=product_name,
        category_name=payload.category_name,
        platform=payload.platform,
        destination_url=payload.destination_url,
        referrer=request.headers.get("referer"),
        utm_source=payload.utm_source,
        utm_medium=payload.utm_medium,
        utm_campaign=payload.utm_campaign,
    )

    db.add(click)
    db.commit()
    db.refresh(click)

    return {
        "status": "recorded",
        "id": click.id,
    }
