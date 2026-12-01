# Frontend

Interface da plataforma Empório Sperandio.

A vitrine pública está em `index.html` e utiliza HTML, CSS e JavaScript.

O painel administrativo está em `admin/` e utiliza:
- `admin/index.html`
- `admin/assets/admin.css`
- `admin/assets/admin.js`

O FastAPI serve a vitrine e os arquivos do painel.
O frontend consome os endpoints da API disponíveis em `/api/v1/`.

A aplicação utiliza a mesma origem para frontend e backend.
EOF
