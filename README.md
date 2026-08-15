# Substituir - Monorepo

Uma aplicação fullstack com NestJS (Backend), Next.js (Frontend), PostgreSQL e Docker.

## 📁 Estrutura do Projeto

```
substituir/
├── apps/
│   ├── api/          # Backend NestJS
│   └── web/          # Frontend Next.js
├── packages/
│   └── types/        # Tipos compartilhados
├── scripts/
│   ├── run-dev.js    # Script para rodar o ambiente completo
│   ├── wait-and-migrate.js
│   └── start-web.js
└── docker-compose.yml
```

## 🚀 Começando

### Pré-requisitos

- Node.js 18+
- npm ou yarn
- Docker e Docker Compose

### 1. Instalação

```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

Um arquivo `.env` foi criado com as configurações padrão:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/substituir
API_PORT=3003
WEB_PORT=3002
JWT_SECRET=seu_secret_aqui_trocar_em_producao
```

Se precisar customizar, edite o arquivo `.env` na raiz.

### 3. Iniciar o Ambiente

```bash
npm run dev
```

Este comando irá:

1. ✅ Liberar portas em uso (3002, 3003, 5432)
2. ✅ Iniciar o PostgreSQL com Docker
3. ✅ Aguardar a conexão com o banco
4. ✅ Gerar o Prisma Client
5. ✅ Sincronizar o schema do banco
6. ✅ Iniciar o Backend (NestJS) na porta 3003
7. ✅ Iniciar o Frontend (Next.js) na porta 3002

## 📍 Acessar a Aplicação

- **Frontend**: http://localhost:3002
- **API Documentation (Swagger)**: http://localhost:3003/docs
- **Database**: localhost:5432

## 🛑 Parar o Ambiente

Use `Ctrl + C` para parar o script e encerrar todos os processos.

## 📦 Scripts Disponíveis

```bash
# Inicia todo o ambiente (Docker, DB, API, Frontend)
npm run dev

# Inicia apenas o backend
npm run dev:api

# Inicia apenas o frontend
npm run dev:web

# Compila a aplicação
npm run build

# Instala dependências em todos os workspaces
npm run install:all
```

## 🗂️ Workspaces

O projeto usa workspaces do npm para gerenciar dependências compartilhadas:

- `apps/api` - Backend NestJS
- `apps/web` - Frontend Next.js
- `packages/types` - Tipos TypeScript compartilhados

## 🔧 Troubleshooting

### Docker não está rodando

Se o Docker não estiver disponível, o script continuará tentando rodar a API e Frontend, mas o banco de dados não estará disponível. Você pode:

1. Instalar Docker e Docker Compose
2. Rodar um PostgreSQL local na porta 5432
3. Definir `SKIP_MIGRATE=1` no `.env` para pular as migrações automáticas

### Porta já em uso

O script tenta liberar automaticamente as portas 3002, 3003 e 5432. Se ainda assim houver conflitos:

```bash
# Windows PowerShell
Get-NetTCPConnection -LocalPort 3002 | Stop-Process -Force

# Linux/Mac
lsof -ti:3002 | xargs kill -9
```

### Erro de conexão com o banco

Aguarde alguns segundos e tente novamente. O PostgreSQL leva alguns segundos para ficar pronto. O script espera até 30 segundos por padrão.

## 📚 Documentação Adicional

- [NestJS Docs](https://docs.nestjs.com)
- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [PostgreSQL Docs](https://www.postgresql.org/docs)

## 📄 Licença

Veja o arquivo [LICENSE](LICENSE) para mais detalhes.
