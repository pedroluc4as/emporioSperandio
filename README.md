<div align="center">
  <img src="./identidade-visual/logo-principal.png" width="30%" alt="Empório Sperandio — identidade visual">

  <h1>🛍️ EMPÓRIO SPERANDIO</h1>

  <h3>🏷️ Ofertas, promoções e cupons em um só lugar.</h3>

  <p>Uma plataforma digital para descobrir oportunidades de compra, acompanhar ofertas e administrar um catálogo de produtos por meio de uma vitrine pública e um painel administrativo.</p>

  <p>
    <img src="https://img.shields.io/badge/Python-3.13-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python 3.13">
    <img src="https://img.shields.io/badge/FastAPI-API-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI">
    <img src="https://img.shields.io/badge/MySQL-8.4-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL">
    <img src="https://img.shields.io/badge/Docker-Container-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker">
    <img src="https://img.shields.io/badge/Tests-Pytest-0A9EDC?style=for-the-badge&logo=pytest&logoColor=white" alt="Pytest">
  </p>

  **[📁 Repositório](https://github.com/pedroluc4as/emporioSperandio)** · **[🌐 Aplicação em produção](https://emporio-sperandio-api.onrender.com)**
</div>

## 📸 Sobre o projeto

O **Empório Sperandio** é uma plataforma de ofertas, promoções e cupons criada para reunir oportunidades de compra em uma vitrine digital organizada.

Os visitantes podem navegar por produtos, consultar preços e cupons, visualizar imagens e acessar lojas parceiras por meio de links de afiliados. A administração da loja é realizada em um painel próprio, com autenticação, gerenciamento do catálogo e indicadores de atividade.

A aplicação utiliza **FastAPI** para servir a interface e disponibilizar a API, **SQLAlchemy** para persistência e **MySQL/TiDB Cloud** como banco de dados.

### ✨ Principais funcionalidades

- 🛒 **Vitrine de ofertas:** exibição de produtos ativos e dentro do prazo de validade.
- 🗂️ **Categorias e subcategorias:** organização do catálogo para facilitar a navegação.
- 💸 **Preços e cupons:** apresentação de preço original, preço promocional e código de cupom.
- 🔗 **Links de afiliados:** direcionamento para a página da loja parceira.
- 📊 **Registro de cliques:** armazenamento de eventos de acesso aos links de ofertas.
- 🖼️ **Galeria de produtos:** suporte a até oito imagens por produto, com ordenação.
- ⭐ **Produtos em destaque:** identificação de ofertas que recebem destaque na vitrine.
- 🔐 **Painel administrativo:** login e gerenciamento protegido do catálogo.
- 📈 **Dashboard:** indicadores de produtos, ofertas, destaques e cliques.
- 🎨 **Configurações da loja:** nome, cores, fontes, banners, canais e avisos.
- 📱 **Interface responsiva:** layout preparado para diferentes tamanhos de tela.

---

## 🎨 Identidade visual

Os materiais de marca estão reunidos em `identidade-visual/`, incluindo logos, fontes, ícones e o documento de referência para cores e tipografia.

<div align="center">
  <img src="./identidade-visual/logo-principal.png" width="30%" alt="Logo principal do Empório Sperandio">
  <p><em>Logo principal</em></p>
</div>

<div align="center">
  <img src="./identidade-visual/logo-simplificada.png" width="12%" alt="Logo simplificada do Empório Sperandio">
  <p><em>Logo simplificada</em></p>
</div>

| Arquivo | Descrição |
|---|---|
| `logo-principal.png` | Assinatura visual principal |
| `logo-simplificada.png` | Versão compacta da marca |
| `fonte-titulos.ttf` | Fonte definida para títulos |
| `fonte-textos.ttf` | Fonte definida para textos |
| `icones-vendas.png` | Elementos gráficos de apoio |
| `css colors and fonts.docx` | Referência de cores e tipografia |

> 💡 Mantenha os nomes e os caminhos dos arquivos ao utilizar esses recursos em outras partes do projeto.

---

## 🛠️ Tecnologias

O projeto possui uma arquitetura organizada em interface, API, persistência de dados e infraestrutura.

### Frontend (interface)

<p>
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
</p>

- **HTML5:** estrutura da vitrine pública e do painel administrativo.
- **CSS3:** estilos, identidade visual e responsividade.
- **JavaScript:** interações da interface e comunicação com a API por requisições HTTP.

### Backend (servidor)

<p>
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/Uvicorn-4051B5?style=for-the-badge&logo=gunicorn&logoColor=white" alt="Uvicorn">
</p>

- **Python 3.13:** linguagem utilizada no backend.
- **FastAPI:** disponibilização dos endpoints REST e entrega das páginas.
- **Uvicorn:** servidor ASGI utilizado para executar a aplicação.
- **Pydantic Settings:** leitura e validação das configurações de ambiente.

### Banco de dados e persistência

<p>
  <img src="https://img.shields.io/badge/SQLAlchemy-D71F00?style=for-the-badge&logo=sqlalchemy&logoColor=white" alt="SQLAlchemy">
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL">
</p>

- **SQLAlchemy 2:** mapeamento objeto-relacional e operações no banco.
- **MySQL 8.4:** banco relacional utilizado no ambiente local.
- **TiDB Cloud:** banco gerenciado compatível com o protocolo MySQL utilizado na produção.
- **PyMySQL:** driver de conexão entre Python e banco de dados.

### Infraestrutura e testes

<p>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker">
  <img src="https://img.shields.io/badge/Render-000000?style=for-the-badge&logo=render&logoColor=white" alt="Render">
  <img src="https://img.shields.io/badge/Pytest-0A9EDC?style=for-the-badge&logo=pytest&logoColor=white" alt="Pytest">
</p>

- **Docker e Docker Compose:** construção e execução de contêineres.
- **Render:** hospedagem do serviço da aplicação.
- **Pytest:** execução dos testes automatizados.
- **Caddy:** proxy reverso e configuração de HTTPS na composição de produção.

---

## 🧩 Arquitetura do sistema

O FastAPI atua como ponto central da aplicação: serve a vitrine pública, disponibiliza o painel administrativo e reúne as rotas da API em `/api/v1/`.

O SQLAlchemy faz a comunicação entre as regras da aplicação e o banco de dados. No ambiente local, o MySQL é executado em contêiner. Na produção, a aplicação pode utilizar o banco gerenciado TiDB Cloud com conexão TLS.

```text
                  VISITANTE / ADMINISTRADOR
                            |
                            v
                 FRONTEND (HTML, CSS, JS)
                     |              |
                     |              +---- /admin
                     v
                   FASTAPI
                     |
              +------+------+
              |             |
              v             v
           API REST     SQLALCHEMY
                            |
                            v
                       MYSQL / TIDB
```

### 🔌 Principais rotas

| Rota | Finalidade |
|---|---|
| `/` | Vitrine pública |
| `/admin` | Painel administrativo |
| `/api/v1/health` | Verificação da API e da conexão com o banco |
| `/api/v1/products` | Consulta das ofertas ativas |
| `/api/v1/store/settings` | Configurações públicas da loja |
| `/api/v1/clicks` | Registro de cliques em ofertas |
| `/api/v1/admin/login` | Autenticação administrativa |
| `/api/v1/admin/session` | Verificação da sessão administrativa |
| `/api/v1/admin/dashboard` | Indicadores do painel |
| `/api/v1/admin/products` | Consulta e gerenciamento administrativo de produtos |
| `/api/v1/admin/categories` | Consulta e gerenciamento de categorias |

A documentação interativa da API (`/docs`) é habilitada apenas no ambiente de desenvolvimento.

---

## 📂 Estrutura do projeto

A estrutura separa a interface, a API, os modelos de dados, os scripts auxiliares, os testes e os materiais de identidade visual.

```text
emporioSperandio/
│
├── backend/
│   ├── app/
│   │   ├── api/                 # Endpoints da aplicação
│   │   ├── core/                # Configurações e segurança
│   │   ├── db/                  # Engine e sessões do banco
│   │   ├── models/              # Entidades SQLAlchemy
│   │   ├── schemas/             # Validação de dados
│   │   └── main.py              # Inicialização do FastAPI
│   ├── certs/                   # Certificado CA para TLS
│   └── requirements.txt
│
├── database/
│   └── init/                    # Scripts SQL iniciais
│
├── frontend/
│   ├── admin/                   # Painel administrativo
│   │   └── assets/              # CSS e JavaScript do painel
│   ├── assets/                  # Logos utilizadas pela interface
│   └── index.html               # Vitrine pública
│
├── identidade-visual/           # Logos, fontes e referências visuais
├── scripts/                     # Scripts de configuração e verificação
├── tests/                       # Testes automatizados
│
├── .env.example                 # Modelo de variáveis de ambiente
├── Dockerfile
├── compose.yaml                 # Ambiente local (MySQL)
├── compose.production.yaml      # Composição de produção
├── Caddyfile
├── requirements-dev.txt
├── INSTRUCOES-PAINEL-ADMIN.md
├── teste.mp4                    # Vídeo de teste
└── README.md
```

---

## 🚀 Como executar o projeto

Siga os passos abaixo para preparar o ambiente local.

### Pré-requisitos

- [Python 3.13](https://www.python.org/downloads/)
- [Docker Engine](https://docs.docker.com/engine/install/)
- [Docker Compose](https://docs.docker.com/compose/)
- [Git](https://git-scm.com/)

### 1️⃣ Clone o repositório

```bash
git clone https://github.com/pedroluc4as/emporioSperandio.git
cd emporioSperandio
```

### 2️⃣ Crie o arquivo de ambiente

O projeto possui um script que gera credenciais aleatórias para o banco local e cria o arquivo `.env` sem sobrescrever um arquivo que já exista.

```bash
python3 scripts/create-env.py
```

> 🔐 O arquivo `.env` contém credenciais locais e não deve ser enviado ao GitHub. O repositório possui regras no `.gitignore` para mantê-lo fora do controle de versão.

### 3️⃣ Inicie o banco MySQL

Com o Docker em execução:

```bash
docker compose up -d mysql
```

Confira o estado do contêiner:

```bash
docker compose ps
```

O serviço utiliza volume persistente e os scripts SQL da pasta `database/init/` na inicialização de um volume novo.

### 4️⃣ Crie e ative o ambiente virtual

**Linux / macOS**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

**Windows (PowerShell)**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

### 5️⃣ Instale as dependências

```bash
python -m pip install --upgrade pip
python -m pip install -r backend/requirements.txt
python -m pip install -r requirements-dev.txt
```

### 6️⃣ Configure o administrador

Com o arquivo `.env` criado, execute o assistente de configuração:

```bash
python scripts/setup-admin.py
```

O script solicita usuário e senha. A senha precisa ter pelo menos 12 caracteres e é armazenada como hash scrypt; o texto puro não é gravado no arquivo.

### 7️⃣ Execute a aplicação

Na raiz do repositório, com o ambiente virtual ativado:

```bash
uvicorn app.main:app --app-dir backend --reload
```

A aplicação ficará disponível nos endereços abaixo:

| Recurso | Endereço local |
|---|---|
| Vitrine pública | http://127.0.0.1:8000/ |
| Painel administrativo | http://127.0.0.1:8000/admin |
| Saúde da API | http://127.0.0.1:8000/api/v1/health |
| Documentação da API (desenvolvimento) | http://127.0.0.1:8000/docs |

---

## 🧪 Testes automatizados

Os testes verificam regras de entrada, segurança administrativa e operações do catálogo.

Na raiz do projeto, com o ambiente virtual ativado, execute:

```bash
PYTHONPATH=backend python -m pytest -q
```

Para conferir a consistência das dependências instaladas:

```bash
python -m pip check
```

---

## 🐳 Docker

Para construir a imagem da aplicação:

```bash
docker build -t emporio-sperandio-api .
```

Para subir o banco local:

```bash
docker compose up -d mysql
```

O arquivo `compose.production.yaml` descreve uma composição com aplicação, MySQL e Caddy. Antes de utilizá-la, configure as variáveis obrigatórias de produção no ambiente.

---

## ☁️ Deploy

A aplicação está publicada no Render e utiliza banco de dados compatível com MySQL no TiDB Cloud.

- **Aplicação:** https://emporio-sperandio-api.onrender.com
- **Hospedagem da aplicação:** Render
- **Banco de dados:** TiDB Cloud
- **Conexão com o banco em produção:** TLS com validação do certificado e da identidade do servidor

As credenciais, hashes, segredos de sessão e URLs privadas do banco devem ser configurados nas variáveis de ambiente do provedor. Nunca inclua esses valores no README ou no repositório.

---

## 🔐 Segurança

- Senhas administrativas armazenadas com hash **scrypt**.
- Sessões administrativas assinadas com **HMAC**.
- Cookies de sessão com atributos **HttpOnly** e **SameSite=Strict**.
- Cookie **Secure** obrigatório em produção.
- Validação de URLs HTTP/HTTPS recebidas para links de produtos e registro de cliques.
- Validação de preços, categorias e imagens na entrada da API.
- Conexão TLS com verificação de certificado e identidade do servidor do banco em produção.
- Contêiner da aplicação configurado para executar com usuário sem privilégios administrativos.

> ⚠️ O limitador de tentativas de login desta versão mantém o estado na memória do processo. Em uma implantação com múltiplas instâncias ou workers, é necessário utilizar um mecanismo compartilhado e persistente de rate limiting.

---

## 📌 Observações

- O arquivo `.env.example` é um modelo; para o ambiente local, utilize `python3 scripts/create-env.py`.
- O `.env` real não deve ser versionado nem compartilhado.
- Os scripts SQL de inicialização são executados automaticamente quando o volume do MySQL é criado pela primeira vez.
- Alterações futuras no schema devem ser aplicadas por um processo controlado de migração ou atualização do banco.
- Preserve os nomes e caminhos dos arquivos de identidade visual e das imagens.
- O vídeo `teste.mp4` está versionado no repositório. Para exibir um player no README, substitua o endereço de exemplo na seção **Demonstração** pela URL de anexo gerada pelo GitHub.

---

## 👥 Desenvolvimento

**Pedro Sperandio e Isadora Martins**

<p align="center">
  <em>🛍️ Empório Sperandio — oportunidades de compra em um só lugar.</em>
  <br><br>
  Desenvolvido com Python, FastAPI, MySQL e Docker.
</p>
