#!/usr/bin/env python3
"""Configure a single administrator locally without printing credentials."""

import getpass
import hashlib
import os
import secrets
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[1]
ENV_FILE = PROJECT_ROOT / ".env"


def update_env(text: str, values: dict[str, str]) -> str:
    lines = text.splitlines()
    remaining = set(values)
    updated: list[str] = []
    for line in lines:
        key = line.split("=", 1)[0].strip() if "=" in line and not line.lstrip().startswith("#") else None
        if key in values:
            updated.append(f"{key}={values[key]}")
            remaining.discard(key)
        else:
            updated.append(line)
    if remaining:
        if updated and updated[-1].strip():
            updated.append("")
        updated.append("# Credenciais do painel administrativo")
        updated.extend(f"{key}={values[key]}" for key in values if key in remaining)
    return "\n".join(updated).rstrip() + "\n"


def main() -> None:
    if not ENV_FILE.is_file():
        raise SystemExit("Arquivo .env não encontrado. Execute este script na pasta do projeto após configurar o ambiente.")

    print("Configuração do painel administrativo do Empório Sperandio")
    username = input("Usuário administrativo [admin]: ").strip() or "admin"
    if len(username) > 120 or any(char.isspace() for char in username):
        raise SystemExit("O usuário deve ter até 120 caracteres e não pode conter espaços.")

    password = getpass.getpass("Crie uma senha com pelo menos 12 caracteres: ")
    confirmation = getpass.getpass("Confirme a senha: ")
    if len(password) < 12:
        raise SystemExit("A senha precisa ter pelo menos 12 caracteres.")
    if password != confirmation:
        raise SystemExit("As senhas não coincidem.")

    salt = secrets.token_bytes(16)
    n, r, p = 16384, 8, 1
    digest = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=n, r=r, p=p, dklen=64)
    password_hash = f"scrypt${n}${r}${p}${salt.hex()}${digest.hex()}"
    values = {
        "ADMIN_USERNAME": username,
        "ADMIN_PASSWORD_HASH": password_hash,
        "ADMIN_SESSION_SECRET": secrets.token_urlsafe(48),
        "ADMIN_SESSION_MINUTES": "480",
        "ADMIN_COOKIE_SECURE": "false",
    }

    original = ENV_FILE.read_text(encoding="utf-8")
    updated = update_env(original, values)
    temporary = ENV_FILE.with_suffix(".env.tmp")
    temporary.write_text(updated, encoding="utf-8")
    os.chmod(temporary, 0o600)
    temporary.replace(ENV_FILE)
    os.chmod(ENV_FILE, 0o600)
    print("Painel configurado. Usuário salvo no .env; a senha foi armazenada como hash.")
    print("Reinicie o Uvicorn para carregar as novas configurações.")


if __name__ == "__main__":
    main()
