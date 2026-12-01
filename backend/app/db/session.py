from collections.abc import Generator
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings


# Configuração TLS exclusiva para produção (TiDB Cloud).
connect_args = {}

if settings.app_env == "production":
    ca_file = (
        Path(__file__).resolve().parents[2]
        / "certs"
        / "isrgrootx1.pem"
    )

    if not ca_file.is_file():
        raise RuntimeError(
            f"Certificado CA não encontrado: {ca_file}"
        )

    connect_args = {
        "ssl_ca": str(ca_file),
        "ssl_verify_cert": True,
        "ssl_verify_identity": True,
    }


engine = create_engine(
    settings.database_url,
    connect_args=connect_args,
    pool_pre_ping=True,
    pool_recycle=300,
    echo=settings.app_env == "development" and False,
)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
    expire_on_commit=False,
)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()