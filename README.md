# BeforeAfter Pro - Monorepo (App + API)

Plataforma para registro e comparação visual de evolução clínica.

## Stack atual

- App: Expo + React Native + TypeScript
- API: NestJS + Prisma
- Backend services: Supabase (Postgres + Auth + Storage)

## Estrutura

- `app/`, `components/`, `hooks/`, `assets/`: aplicativo mobile/web
- `backend/`: API NestJS e modelo de domínio
- `docs/`: guias de arquitetura, setup e retomada

## Setup rápido

1. Instalar dependências:

```bash
npm install
npm --prefix backend install
```

2. Configurar ambiente backend:

```bash
cp backend/.env.example backend/.env
```

3. Preencher o `.env` com dados do seu projeto Supabase.

4. Gerar Prisma Client e aplicar schema:

```bash
npm run backend:prisma:generate
npm run backend:db:push
```

5. Iniciar backend:

```bash
npm run backend:start:dev
```

6. Iniciar app:

```bash
npm start
```

## Endpoints atuais

Base URL: `http://localhost:4000/api/v1`

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `GET /workspaces` (Bearer token Supabase)
- `POST /workspaces` (Bearer token Supabase)
- `GET /patients?workspaceId=...` (Bearer token Supabase)
- `POST /patients` (Bearer token Supabase)
- `GET /cases?patientId=...` (Bearer token Supabase)
- `POST /cases` (Bearer token Supabase)
- `POST /storage/signed-upload-url` (Bearer token Supabase)
- `GET /storage/signed-read-url?path=...` (Bearer token Supabase)

## Documentação adicional

- [`docs/SETUP_SUPABASE.md`](/Users/rodrigovianaquintas/Documents/Dev/app1/docs/SETUP_SUPABASE.md)
- [`docs/ARCHITECTURE.md`](/Users/rodrigovianaquintas/Documents/Dev/app1/docs/ARCHITECTURE.md)
- [`docs/PROJECT_RUNBOOK.md`](/Users/rodrigovianaquintas/Documents/Dev/app1/docs/PROJECT_RUNBOOK.md)
- [`docs/IMPLEMENTATION_STATUS.md`](/Users/rodrigovianaquintas/Documents/Dev/app1/docs/IMPLEMENTATION_STATUS.md)
