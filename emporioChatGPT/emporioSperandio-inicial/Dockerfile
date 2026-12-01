FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

# Usuário sem privilégios administrativos.
RUN addgroup --system --gid 10001 app \
    && adduser --system --uid 10001 --ingroup app \
       --no-create-home app

# Instala somente as dependências de execução.
COPY backend/requirements.txt ./backend/requirements.txt

RUN python -m pip install --no-cache-dir \
    -r backend/requirements.txt

# Copia apenas o backend e a vitrine que fazem parte da aplicação.
COPY --chown=10001:10001 backend ./backend
COPY --chown=10001:10001 frontend ./frontend

USER 10001:10001

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/v1/health', timeout=3)" || exit 1

# Um worker inicialmente, pois o controle atual de tentativas de login
# é armazenado na memória do processo.
CMD ["uvicorn", "app.main:app", "--app-dir", "backend", "--host", "0.0.0.0", "--port", "8000", "--workers", "1"]