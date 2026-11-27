from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import StoreSetting

router = APIRouter(prefix="/store", tags=["Store"])


@router.get("/settings", summary="Obtém as configurações públicas da loja")
def get_public_settings(db: Session = Depends(get_db)) -> dict[str, str | None]:
    rows = db.scalars(select(StoreSetting).order_by(StoreSetting.setting_key)).all()
    return {row.setting_key: row.setting_value for row in rows}
