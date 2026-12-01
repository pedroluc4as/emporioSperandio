from pathlib import Path
from urllib.parse import urlsplit

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


PROJECT_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    app_name: str = "Empório Sperandio API"
    app_env: str = "development"

    # Sem credencial padrão: DATABASE_URL precisa existir no ambiente.
    database_url: str = Field(min_length=1)

    admin_api_key: str = ""
    admin_username: str = "admin"
    admin_password_hash: str = ""
    admin_session_secret: str = ""
    admin_session_minutes: int = Field(default=480, ge=15, le=1440)
    admin_cookie_secure: bool = False

    cors_origins: str = (
        "http://127.0.0.1:5500,http://localhost:5500,"
        "http://127.0.0.1:8000,http://localhost:8000"
    )

    model_config = SettingsConfigDict(
        env_file=PROJECT_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.cors_origins.split(",")
            if origin.strip()
        ]

    @model_validator(mode="after")
    def validate_environment(self):
        environment = self.app_env.strip().lower()

        if environment not in {"development", "production"}:
            raise ValueError(
                "APP_ENV deve ser development ou production."
            )

        if environment == "production":
            if not self.database_url.startswith("mysql+pymysql://"):
                raise ValueError(
                    "A produção exige uma conexão MySQL com PyMySQL."
                )

            if not self.admin_password_hash.strip():
                raise ValueError(
                    "ADMIN_PASSWORD_HASH é obrigatório em produção."
                )

            if len(self.admin_session_secret) < 32:
                raise ValueError(
                    "ADMIN_SESSION_SECRET precisa ter pelo menos 32 caracteres."
                )

            if not self.admin_cookie_secure:
                raise ValueError(
                    "ADMIN_COOKIE_SECURE precisa ser true em produção."
                )

            if self.admin_api_key.strip():
                raise ValueError(
                    "ADMIN_API_KEY deve ficar vazio em produção."
                )

            for origin in self.cors_origin_list:
                parsed = urlsplit(origin)

                if parsed.scheme != "https" or not parsed.netloc:
                    raise ValueError(
                        "As origens CORS de produção devem utilizar HTTPS."
                    )

        return self


settings = Settings()