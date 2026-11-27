#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

printf '\n== Versões ==\n'
python3 --version
docker --version
docker compose version

printf '\n== Arquivo de ambiente ==\n'
if [[ ! -f .env ]]; then
  echo "Arquivo .env não encontrado. Copie .env.example e preencha as senhas primeiro."
  exit 1
fi

printf '\n== Estado do MySQL ==\n'
docker compose ps mysql

printf '\n== Próxima etapa ==\n'
echo "Ative o ambiente virtual e inicie a API conforme o README.md."
