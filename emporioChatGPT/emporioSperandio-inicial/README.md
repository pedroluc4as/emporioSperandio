# Empório Sperandio

Projeto de uma vitrine de ofertas e promoções com produtos, categorias, cupons, links de afiliados e painel administrativo planejado.

Esta é a **estrutura inicial de migração** do site legado. O HTML existente foi preservado em `legacy/` e ainda não foi integrado à nova API.

## Stack inicial

- **Frontend:** HTML, CSS e JavaScript (manteremos o site atual e faremos a integração por etapas).
- **Backend:** Python 3.13 + FastAPI.
- **Banco:** MySQL 8.4, executado localmente com Docker Compose.
- **ORM/conexão:** SQLAlchemy 2 + PyMySQL.
- **Identidade:** preto `#000000`, cinza `#737373`, branco `#FFFFFF`; Boldonse para marca e Montserrat para textos.

## Requisitos

- Debian 13 (Trixie) ou equivalente.
- Python 3.11+ (ambiente testado como alvo com Python 3.13).
- Git.
- Docker Engine e plugin Docker Compose.

## 1. Instalar Docker no Debian 13

Siga o repositório oficial do Docker para Debian. Os comandos abaixo configuram o repositório APT oficial:

```bash
sudo apt update
sudo apt install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

sudo tee /etc/apt/sources.list.d/docker.sources > /dev/null <<EOF
Types: deb
URIs: https://download.docker.com/linux/debian
Suites: trixie
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update
sudo apt install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
sudo docker run hello-world
```

Por enquanto use `sudo` nos comandos Docker. Não é necessário adicionar seu usuário ao grupo `docker` neste primeiro passo: esse grupo concede privilégios equivalentes a root.

## 2. Criar o ambiente Python

Na pasta raiz do projeto:

```bash
sudo apt install python3-venv
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r backend/requirements.txt
```

## 3. Configurar senhas locais

```bash
python3 scripts/create-env.py
```

O script cria `.env` com senhas aleatórias e permissão de leitura/escrita apenas para seu usuário. Ele não sobrescreve um `.env` existente. **Nunca** envie `.env` ao GitHub; ele já está coberto pelo `.gitignore`.

## 4. Subir o MySQL

```bash
sudo docker compose up -d mysql
sudo docker compose ps
sudo docker compose logs -f mysql
```

Aguarde o status `healthy`. O banco é publicado somente em `127.0.0.1:3306`, não em todas as interfaces de rede. Os dados ficam no volume Docker `emporio-sperandio-mysql-data`.

Os scripts em `database/init/` são executados apenas na primeira criação do volume. Se o volume já existir, editar esses arquivos não recria as tabelas.

## 5. Iniciar a API

Em outro terminal, na raiz do projeto:

```bash
source .venv/bin/activate
uvicorn app.main:app --app-dir backend --reload
```

Verificações:

- API: http://127.0.0.1:8000/
- Saúde + MySQL: http://127.0.0.1:8000/api/v1/health
- Produtos: http://127.0.0.1:8000/api/v1/products
- Configurações públicas: http://127.0.0.1:8000/api/v1/store/settings
- Swagger: http://127.0.0.1:8000/docs

A listagem de produtos deve retornar `[]` enquanto não houver produtos válidos cadastrados. Isso é esperado nesta etapa.

## Estrutura

```text
emporioSperandio/
├── backend/
│   ├── app/
│   │   ├── api/            # endpoints REST
│   │   ├── core/           # configurações
│   │   ├── db/             # conexão SQLAlchemy
│   │   ├── models/         # tabelas/entidades
│   │   └── main.py
│   └── requirements.txt
├── database/
│   └── init/               # SQL de criação e valores padrão
├── frontend/
│   └── assets/css/         # tokens da identidade visual
├── legacy/                 # cópia preservada dos arquivos antigos
├── scripts/
├── tests/
├── .env.example
├── .gitignore
└── compose.yaml
```

## Backup inicial do banco

```bash
mkdir -p backups
sudo docker compose exec -T mysql sh -c 'exec mysqldump -u root -p"$MYSQL_ROOT_PASSWORD" --single-transaction "$MYSQL_DATABASE"' > "backups/emporio-$(date +%F-%H%M).sql"
```

O backup contém dados da loja. Armazene-o em local protegido e não o publique no GitHub.

## Observações de migração

- `legacy/` contém o frontend e a configuração antigos. A configuração antiga aponta para Google Sheets e não deve ser usada na versão nova.
- A planilha original possui registros de exemplo, inclusive dados de uma loja de demonstração. Nenhum produto ou dado comercial foi importado automaticamente.
- A integração da vitrine antiga com a nova API será feita depois da validação dos campos, endpoints e dados que realmente pertencem ao Empório Sperandio.
- Autenticação administrativa, cadastro/edição, gestão de imagens, registro de cliques via API, testes e publicação ainda serão implementados.

## Autor

[@pedroluc4as](https://github.com/pedroluc4as)
