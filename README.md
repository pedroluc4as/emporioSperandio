# Empório Sperandio

Plataforma digital de ofertas, promoções e cupons, com vitrine pública e painel administrativo.

## Sobre o projeto

O Empório Sperandio reúne produtos e oportunidades de compra em uma interface organizada.
Os visitantes podem consultar ofertas, visualizar preços e acessar lojas parceiras por meio
de links de afiliados.

O sistema possui um painel administrativo para gerenciamento do catálogo e das configurações
da loja.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Frontend | HTML5, CSS3 e JavaScript |
| Backend | Python e FastAPI |
| ORM | SQLAlchemy |
| Banco de dados | MySQL / TiDB Cloud |
| Driver | PyMySQL |
| Infraestrutura | Docker e Render |
| Testes | Pytest |

## Funcionalidades

- Vitrine pública de produtos e promoções.
- Organização por categorias e subcategorias.
- Exibição de preços promocionais e cupons.
- Redirecionamento para lojas parceiras.
- Registro de cliques em links de afiliados.
- Painel administrativo autenticado.
- Cadastro, edição e exclusão de produtos.
- Gerenciamento de categorias.
- Configurações da identidade visual.
- Indicadores administrativos.

## Arquitetura

O FastAPI serve o frontend e disponibiliza os endpoints da API.

O SQLAlchemy realiza a comunicação entre o backend e o banco de dados.
Em produção, a aplicação é executada em um contêiner Docker no Render,
enquanto o banco fica hospedado no TiDB Cloud.

## Estrutura do projeto

```text
emporioSperandio/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   └── schemas/
│   ├── certs/
│   └── requirements.txt
├── database/
│   └── init/
├── frontend/
│   ├── admin/
│   └── index.html
├── scripts/
├── tests/
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile
├── compose.yaml
└── requirements-dev.txt
