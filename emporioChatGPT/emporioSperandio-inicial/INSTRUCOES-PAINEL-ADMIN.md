# Atualização: painel administrativo do Empório Sperandio

## O que esta atualização inclui

- Página administrativa em `/admin`.
- Login com hash de senha scrypt e sessão assinada em cookie HttpOnly/SameSite Strict.
- Limite básico de tentativas de login por endereço IP.
- Dashboard com contagem de produtos, ofertas ativas, destaques e cliques.
- Listagem completa de produtos, incluindo inativos.
- Cadastro, edição e exclusão de produtos pela interface.
- Criação rápida de categorias.
- Swagger preservado para uso técnico.

## Instalação

1. Faça backup dos arquivos indicados antes de extrair.
2. Extraia o ZIP na raiz da pasta `emporioSperandio-inicial`, mantendo a estrutura de diretórios.
3. Na raiz do projeto, ative o ambiente virtual e configure o administrador:

```bash
source .venv/bin/activate
python scripts/setup-admin.py
```

O script pede um nome de usuário e uma senha de pelo menos 12 caracteres. A senha não é exibida nem salva em texto puro. Os dados de autenticação são adicionados ao `.env` local, que recebe permissão `0600`.

4. Reinicie o Uvicorn para carregar as variáveis novas. Na aba do servidor, pressione `Ctrl+C` e inicie novamente:

```bash
uvicorn app.main:app --app-dir backend --reload
```

5. Abra `http://127.0.0.1:8000/admin`.

## Segurança

- Não compartilhe `.env`, senha ou chaves.
- Em produção, publique somente atrás de HTTPS e defina `ADMIN_COOKIE_SECURE=true` no `.env`.
- O limite de tentativas de login desta primeira versão é mantido em memória do processo; antes de exposição pública, recomendamos adicionar limitação persistente, logs de auditoria, recuperação de senha e política de backup.
- A autenticação por `X-Admin-Key` continua disponível para manutenção técnica e compatibilidade; o cliente usa login no navegador.

## Fotos dos produtos

O cadastro aceita URLs de imagem opcionais. A importação automática de imagens por link de anúncio será desenvolvida em uma etapa posterior, conforme combinado.
