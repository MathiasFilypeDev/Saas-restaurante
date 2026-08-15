
# Saas-Restaurante

Instruções rápidas para rodar o projeto em desenvolvimento.

## Requisitos

- Node.js (>=18)
- npm
- Docker (opcional, recomendado para Postgres)

## Instalação

No diretório raiz:

```bash
npm install
```

## Rodando em desenvolvimento (recomendado)

1. Suba o banco Postgres (opcional, recomendado):

```bash
docker compose up -d db
```

2. No diretório raiz, execute:

```bash
npm run dev
```

Isso fará:
- subir o container Postgres (se o Docker estiver instalado),
- iniciar o backend (Nest) em modo watch (`apps/api`),
- iniciar o frontend (Next) em modo dev (`apps/web`).

## Se você não usa Docker

Edite `apps/api/.env` para apontar `DATABASE_URL` para um Postgres acessível.

Para aplicar migrations e gerar client Prisma (quando o DB estiver disponível):

```bash
cd apps/api
npx prisma generate
npx prisma migrate dev --name init
npm run start:dev
```

## Notas úteis

- O script principal é `npm run dev` na raiz.
- Arquivos de interesse: `apps/api/.env`, `docker-compose.yml`, `apps/web/tsconfig.json`.

Se quiser, eu adiciono um script para rodar automaticamente as migrations quando o DB estiver pronto, ou configuro fallback para SQLite local.
