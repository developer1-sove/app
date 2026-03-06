# INTEGRATIONS

## Inventário de integrações (estado atual)
- Plataforma externa principal: Supabase.
- Integração de banco de dados: PostgreSQL hospedado no Supabase via Prisma.
- Provedor de autenticação: Supabase Auth (email/password + JWT).
- Armazenamento de objetos: Supabase Storage com URLs assinadas.
- Webhooks públicos: nenhum implementado nos controllers do backend.
- SDKs de terceiros para pagamento/mensageria/analytics: nenhum detectado nos pacotes-fonte atuais.

## APIs e serviços externos

### Supabase Auth API
- Usada em `backend/src/auth/auth.service.ts` por meio de `createClient(...)` de `@supabase/supabase-js`.
- Operações de API usadas:
  - `auth.signUp(...)` em `register(...)`.
  - `auth.signInWithPassword(...)` em `login(...)`.
- Entradas vêm de DTOs (`backend/src/auth/dto/register.dto.ts`, `backend/src/auth/dto/login.dto.ts`).
- Tokens de saída retornados pelo endpoint da API incluem `accessToken`/`refreshToken` da sessão Supabase.
- Dependências de ambiente: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (`backend/src/config/env.validation.ts`).

### Endpoint JWKS do Supabase para verificação de JWT
- Usado em `backend/src/common/auth/supabase-auth.guard.ts`.
- O guard monta a URL JWKS como ``${SUPABASE_URL}/auth/v1/.well-known/jwks.json``.
- A verificação de JWT é feita via `jwtVerify` de `jose` com issuer ``${SUPABASE_URL}/auth/v1``.
- Aplicado às rotas protegidas em:
  - `backend/src/workspaces/workspaces.controller.ts`
  - `backend/src/patients/patients.controller.ts`
  - `backend/src/cases/cases.controller.ts`
  - `backend/src/storage/storage.controller.ts`

### Supabase Storage API
- Usada em `backend/src/storage/storage.service.ts` por meio do client Supabase com service-role.
- Operações de API usadas:
  - `storage.from(bucket).createSignedUploadUrl(path)`.
  - `storage.from(bucket).createSignedUrl(path, expiresInSeconds)`.
- Exposta pelos endpoints do backend:
  - `POST /api/v1/storage/signed-upload-url`
  - `GET /api/v1/storage/signed-read-url`
  (arquivo do controller: `backend/src/storage/storage.controller.ts`, prefixo global em `backend/src/main.ts`).
- Dependências de ambiente: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`.

## Integração de banco de dados

### PostgreSQL (Supabase-hosted)
- ORM: Prisma (`backend/src/prisma/prisma.service.ts`, `backend/prisma/schema.prisma`).
- Configuração do datasource em `backend/prisma/schema.prisma`:
  - `provider = "postgresql"`
  - `url = env("DATABASE_URL")` (runtime com pooler)
  - `directUrl = env("DIRECT_URL")` (conexão direta para migrações/operações de schema)
- Modelos de domínio mapeados no Prisma incluem `User`, `Workspace`, `Patient`, `Case`, `Session`, etc. (`backend/prisma/schema.prisma`).
- Acesso CRUD implementado por meio do `PrismaService` injetado em:
  - `backend/src/workspaces/workspaces.service.ts`
  - `backend/src/patients/patients.service.ts`
  - `backend/src/cases/cases.service.ts`
  - `backend/src/auth/auth.service.ts` (upsert de usuário após auth).

## Integração de autenticação e autorização
- Provedor de identidade: Supabase Auth.
- Login/register da API é intermediado pelo backend, não direto do código frontend atual (`backend/src/auth/auth.controller.ts`, `backend/src/auth/auth.service.ts`).
- Modelo de acesso protegido da API:
  - O cliente envia `Authorization: Bearer <accessToken>`.
  - O guard verifica a assinatura do JWT contra o JWKS do Supabase.
  - Claims de usuário parseadas são anexadas à requisição via `request.user` (`backend/src/common/auth/supabase-auth.guard.ts`).
- Profundidade atual de autorização: o guard de autenticação existe, mas nenhuma camada explícita de política RBAC por workspace foi encontrada em controllers/services.

## Integrações de webhooks e eventos
- Nenhum endpoint de webhook de entrada detectado:
  - nenhum padrão `@Controller('webhooks')`,
  - nenhum middleware de verificação de assinatura,
  - nenhum uso de SDK de webhook de provedor em `backend/src/`.
- Nenhum mecanismo de envio de webhook de saída detectado (nenhum módulo de fila/dispatcher para callbacks de webhook).

## Status da integração frontend-backend
- O código do app frontend (`app/(tabs)/index.tsx`, `app/(tabs)/explore.tsx`) está atualmente como scaffold/demo e ainda não chama as APIs do backend.
- O contrato de integração está documentado em `README.md` e `docs/SETUP_SUPABASE.md` com URL base `http://localhost:4000/api/v1`.

## Contrato de ambiente para integrações
- Variáveis de env críticas para integração são declaradas/validadas em:
  - `backend/.env.example`
  - `backend/src/config/env.validation.ts`
- Variáveis referenciadas pelo código de integração do backend:
  - `DATABASE_URL`, `DIRECT_URL` (Prisma/Postgres)
  - `SUPABASE_URL`, `SUPABASE_ANON_KEY` (Auth client)
  - `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET` (Storage signed URLs)
  - `CORS_ORIGIN` (cross-origin frontend access)

## Não detectado (importante para planejamento)
- Nenhum provedor Firebase/Auth0/Clerk/Cognito.
- Nenhuma integração Stripe/Pagar.me/PayPal.
- Nenhuma integração com provedor de email/SMS (SendGrid, SES, Twilio, etc.).
- Nenhum uso de SDK nativo de S3 no código de runtime, apesar de chaves extras tipo S3 presentes na lista local de chaves de `backend/.env`.
- Nenhuma integração GraphQL/gRPC; apenas controllers HTTP REST (`backend/src/*/*.controller.ts`).
