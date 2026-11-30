import pytest
from pydantic import ValidationError

from app.schemas.clicks import AffiliateClickCreate
from app.schemas.products import (
    ProductCreate,
    ProductImageInput,
    ProductUpdate,
)


def valid_product(**overrides):
    data = {
        "product_type": "PHYSICAL",
        "name": "Produto de teste",
        "price": "100.00",
        "affiliate_url": "https://loja.example/produto",
    }
    data.update(overrides)
    return data


def test_product_accepts_valid_data():
    product = ProductCreate(**valid_product())

    assert product.name == "Produto de teste"
    assert product.price == 100


@pytest.mark.parametrize(
    "url",
    [
        "javascript:alert(1)",
        "data:text/html,test",
        "ftp://loja.example/produto",
        "https://usuario:senha@loja.example/produto",
        "endereco-invalido",
    ],
)
def test_product_rejects_invalid_affiliate_urls(url):
    with pytest.raises(ValidationError):
        ProductCreate(**valid_product(affiliate_url=url))


def test_product_accepts_valid_image():
    image = ProductImageInput(
        image_url="https://images.example/produto.jpg",
        position=1,
    )

    assert image.position == 1


def test_product_rejects_invalid_image_url():
    with pytest.raises(ValidationError):
        ProductImageInput(
            image_url="javascript:alert(1)",
            position=1,
        )


def test_product_accepts_eight_images():
    images = [
        {
            "image_url": f"https://images.example/{position}.jpg",
            "position": position,
        }
        for position in range(1, 9)
    ]

    product = ProductCreate(**valid_product(images=images))

    assert len(product.images) == 8


def test_product_rejects_nine_images():
    images = [
        {
            "image_url": f"https://images.example/{position}.jpg",
            "position": position,
        }
        for position in range(1, 10)
    ]

    with pytest.raises(ValidationError):
        ProductCreate(**valid_product(images=images))


def test_product_update_rejects_invalid_affiliate_url():
    with pytest.raises(ValidationError):
        ProductUpdate(affiliate_url="javascript:alert(1)")


def test_click_accepts_valid_data():
    click = AffiliateClickCreate(
        product_id=1,
        product_name="Produto de teste",
        destination_url="https://loja.example/produto",
    )

    assert click.product_id == 1


def test_click_rejects_zero_product_id():
    with pytest.raises(ValidationError):
        AffiliateClickCreate(
            product_id=0,
            product_name="Produto de teste",
            destination_url="https://loja.example/produto",
        )


def test_click_rejects_oversized_destination_url():
    with pytest.raises(ValidationError):
        AffiliateClickCreate(
            product_name="Produto de teste",
            destination_url="https://loja.example/" + ("a" * 2048),
        )