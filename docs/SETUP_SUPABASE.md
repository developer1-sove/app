# Setup Supabase

## 1. Criar projeto no Supabase

- Crie um projeto no painel Supabase
- Anote:
  - `Project URL`
  - `anon public key`
  - `service_role key`
  - senha do banco

## 2. Criar bucket de imagens

No Supabase Storage, criar bucket:

- Nome: `app1-images` (ou outro valor e atualizar `.env`)
- Recomenda-se bucket privado

## 3. Configurar `.env`

Arquivo: `backend/.env`

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://postgres.<PROJECT_REF>:<DB_PASSWORD>@aws-0-<REGION>.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1
DIRECT_URL=postgresql://postgres:<DB_PASSWORD>@db.<PROJECT_REF>.supabase.co:5432/postgres?sslmode=require
SUPABASE_URL=https://<PROJECT_REF>.supabase.co
SUPABASE_ANON_KEY=<SUPABASE_ANON_KEY>
SUPABASE_SERVICE_ROLE_KEY=<SUPABASE_SERVICE_ROLE_KEY>
SUPABASE_STORAGE_BUCKET=app1-images
CORS_ORIGIN=http://localhost:8081,http://localhost:3000
```

## 4. Aplicar schema

Importante: `DATABASE_URL` deve ser a URL do pooler (runtime) e `DIRECT_URL` a conexão direta (migrações/schema).

```bash
npm run backend:prisma:generate
npm run backend:db:push
```

## 5. Configurar Auth

No Supabase Auth:

- Habilitar Email/Password
- Definir URL de redirect para app/web quando necessário
- Ajustar confirmação de e-mail conforme estratégia do produto

## 6. Testar API

- Subir backend com `npm run backend:start:dev`
- Testar `POST /api/v1/auth/register`
- Testar `POST /api/v1/auth/login`
- Usar `accessToken` em `Authorization: Bearer <token>`
