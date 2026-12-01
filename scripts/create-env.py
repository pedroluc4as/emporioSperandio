#!/usr/bin/env python3
"""Create a local .env with random MySQL credentials; never overwrites an existing file."""
from pathlib import Path
import secrets

root = Path(__file__).resolve().parents[1]
env_file = root / ".env"
if env_file.exists():
    raise SystemExit(".env já existe; nada foi alterado para preservar suas credenciais.")

db_password = secrets.token_urlsafe(32)
root_password = secrets.token_urlsafe(40)
content = f"""# Gerado localmente. Este arquivo não deve ser enviado ao GitHub.
MYSQL_DATABASE=emporio_sperandio
MYSQL_USER=emporio_app
MYSQL_PASSWORD={db_password}
MYSQL_ROOT_PASSWORD={root_password}
MYSQL_PORT=3306

DATABASE_URL=mysql+pymysql://emporio_app:{db_password}@127.0.0.1:3306/emporio_sperandio?charset=utf8mb4
APP_ENV=development
APP_NAME=Empório Sperandio API
CORS_ORIGINS=http://127.0.0.1:5500,http://localhost:5500,http://127.0.0.1:8000,http://localhost:8000
"""
env_file.write_text(content, encoding="utf-8")
env_file.chmod(0o600)
print("Arquivo .env criado com credenciais aleatórias e permissão 600.")
print("Guarde suas credenciais. O arquivo .env está excluído do Git pelo .gitignore.")
