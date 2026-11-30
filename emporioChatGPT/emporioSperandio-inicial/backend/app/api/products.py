from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.db.session import get_db
from app.models import Category, Product, ProductImage
from app.schemas.products import ProductCreate, ProductUpdate
from app.core.security import require_admin_access

router = APIRouter(prefix="/products", tags=["Products"])


def serialize_product(product: Product) -> dict:
    return {
        "id": product.id,
        "type": product.product_type,
        "platform": product.platform,
        "category": product.category.name if product.category else None,
        "category_id": product.category_id,
        "subcategory": product.subcategory.name if product.subcategory else None,
        "subcategory_id": product.subcategory_id,
        "name": product.name,
        "description": product.description,
        "price": str(product.price),
        "promotional_price": (
            str(product.promotional_price)
            if product.promotional_price is not None else None
        ),
        "coupon": product.coupon,
        "valid_until": (
            product.offer_valid_until.isoformat()
            if product.offer_valid_until else None
        ),
        "affiliate_url": product.affiliate_url,
        "button_text": product.button_text,
        "video_url": product.video_url,
        "active": product.is_active,
        "sort_order": product.sort_order,
        "featured": product.is_featured,
        "images": [image.image_url for image in product.images],
    }


def get_product_or_404(db: Session, product_id: int) -> Product:
    statement = (
        select(Product)
        .where(Product.id == product_id)
        .options(
            selectinload(Product.category),
            selectinload(Product.subcategory),
            selectinload(Product.images),
        )
    )
    product = db.scalar(statement)

    if product is None:
        raise HTTPException(status_code=404, detail="Produto não encontrado")

    return product


def validate_categories(
    db: Session,
    category_id: int | None,
    subcategory_id: int | None,
) -> None:
    ids = {value for value in (category_id, subcategory_id) if value is not None}

    if not ids:
        return

    found = set(
        db.scalars(select(Category.id).where(Category.id.in_(ids))).all()
    )

    if ids != found:
        raise HTTPException(
            status_code=422,
            detail="Uma ou mais categorias informadas não existem",
        )



def validate_images(images: list) -> None:
    if len(images) > 8:
        raise HTTPException(
            status_code=422,
            detail="Um produto pode ter no máximo 8 imagens",
        )

    positions = [
        image.get("position") if isinstance(image, dict) else image.position
        for image in images
    ]

    if any(position is None or position < 1 for position in positions):
        raise HTTPException(
            status_code=422,
            detail="Cada imagem precisa ter uma posição válida",
        )

    if len(positions) != len(set(positions)):
        raise HTTPException(
            status_code=422,
            detail="Cada imagem precisa ter uma posição diferente",
        )
    positions = [
        image.get("position") if isinstance(image, dict) else image.position
        for image in images
    ]

    if any(position is None for position in positions):
        raise HTTPException(
            status_code=422,
            detail="Cada imagem precisa ter uma posição válida",
        )

    if len(positions) != len(set(positions)):
        raise HTTPException(
            status_code=422,
            detail="Cada imagem precisa ter uma posição diferente",
        )

def validate_prices(price, promotional_price) -> None:
    if (
        promotional_price is not None
        and price is not None
        and promotional_price > price
    ):
        raise HTTPException(
            status_code=422,
            detail="O preço promocional não pode ser maior que o preço original",
        )


@router.get("", summary="Lista ofertas ativas")
def list_products(db: Session = Depends(get_db)) -> list[dict]:
    today = date.today()
    statement = (
        select(Product)
        .where(Product.is_active.is_(True))
        .where(
            or_(
                Product.offer_valid_until.is_(None),
                Product.offer_valid_until >= today,
            )
        )
        .options(
            selectinload(Product.category),
            selectinload(Product.subcategory),
            selectinload(Product.images),
        )
        .order_by(Product.sort_order.asc(), Product.id.asc())
    )
    return [
        serialize_product(product)
        for product in db.scalars(statement).all()
    ]


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    summary="Cadastra um produto",
    dependencies=[Depends(require_admin_access)],
)
def create_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
) -> dict:
    validate_categories(db, payload.category_id, payload.subcategory_id)
    validate_images(payload.images)
    validate_prices(payload.price, payload.promotional_price)

    data = payload.model_dump(exclude={"images"})
    product = Product(**data)

    for image in payload.images:
        product.images.append(ProductImage(**image.model_dump()))

    db.add(product)

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Não foi possível cadastrar o produto. Confira os dados.",
        ) from exc

    return serialize_product(get_product_or_404(db, product.id))


@router.patch(
    "/{product_id}",
    summary="Atualiza um produto",
    dependencies=[Depends(require_admin_access)],
)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
) -> dict:
    product = get_product_or_404(db, product_id)
    data = payload.model_dump(exclude_unset=True)

    images = data.pop("images", None)

    if "images" in payload.model_fields_set and images is None:
        raise HTTPException(
            status_code=422,
            detail="O campo images deve ser uma lista, não null",
        )

    required_fields = {
        "product_type",
        "name",
        "price",
        "affiliate_url",
        "is_active",
        "sort_order",
        "is_featured",
    }

    for field in required_fields:
        if field in data and data[field] is None:
            raise HTTPException(
                status_code=422,
                detail=f"O campo {field} não pode ser null",
            )

    category_id = data.get("category_id", product.category_id)
    subcategory_id = data.get("subcategory_id", product.subcategory_id)
    validate_categories(db, category_id, subcategory_id)

    price = data.get("price", product.price)
    promotional_price = data.get(
        "promotional_price", product.promotional_price
    )
    validate_prices(price, promotional_price)

    if images is not None:
        validate_images(images)

    for field, value in data.items():
        setattr(product, field, value)

    if images is not None:
        product.images.clear()
        db.flush()

        for image in images:
            product.images.append(ProductImage(**image))

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Não foi possível atualizar o produto. Confira os dados.",
        ) from exc

    return serialize_product(get_product_or_404(db, product_id))


@router.delete(
    "/{product_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Exclui um produto",
    dependencies=[Depends(require_admin_access)],
)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
) -> None:
    product = get_product_or_404(db, product_id)
    db.delete(product)

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Não foi possível excluir o produto",
        ) from exc
