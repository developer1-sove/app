# Backend - BeforeAfter Pro

API NestJS com Prisma usando Supabase como infraestrutura principal.

## Scripts

```bash
npm run start:dev
npm run build
npm run prisma:generate
npm run prisma:migrate:dev
npm run db:push
```

## Ambiente

Copie `backend/.env.example` para `backend/.env` e configure:

- `DATABASE_URL` (Supabase Postgres)
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_STORAGE_BUCKET`
- `CORS_ORIGIN`

## Observação

Os endpoints protegidos validam JWT via JWKS do Supabase Auth.
