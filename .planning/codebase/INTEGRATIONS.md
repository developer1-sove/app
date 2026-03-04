# INTEGRATIONS

## Integration inventory (current state)
- Core external platform: Supabase.
- Database integration: Supabase-hosted PostgreSQL via Prisma.
- Authentication provider: Supabase Auth (email/password + JWT).
- Object storage: Supabase Storage with signed URLs.
- Public webhooks: none implemented in backend controllers.
- Third-party payment/messaging/analytics SDKs: none detected in current source packages.

## External APIs and services

### Supabase Auth API
- Used in `backend/src/auth/auth.service.ts` through `@supabase/supabase-js` `createClient(...)`.
- API operations used:
  - `auth.signUp(...)` in `register(...)`.
  - `auth.signInWithPassword(...)` in `login(...)`.
- Inputs come from DTOs (`backend/src/auth/dto/register.dto.ts`, `backend/src/auth/dto/login.dto.ts`).
- Output tokens returned by API endpoint include `accessToken`/`refreshToken` from Supabase session.
- Environment dependencies: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (`backend/src/config/env.validation.ts`).

### Supabase JWKS endpoint for JWT verification
- Used in `backend/src/common/auth/supabase-auth.guard.ts`.
- Guard builds JWKS URL as ``${SUPABASE_URL}/auth/v1/.well-known/jwks.json``.
- JWT verification performed via `jwtVerify` from `jose` with issuer ``${SUPABASE_URL}/auth/v1``.
- Applied to protected routes in:
  - `backend/src/workspaces/workspaces.controller.ts`
  - `backend/src/patients/patients.controller.ts`
  - `backend/src/cases/cases.controller.ts`
  - `backend/src/storage/storage.controller.ts`

### Supabase Storage API
- Used in `backend/src/storage/storage.service.ts` through service-role Supabase client.
- API operations used:
  - `storage.from(bucket).createSignedUploadUrl(path)`.
  - `storage.from(bucket).createSignedUrl(path, expiresInSeconds)`.
- Exposed by backend endpoints:
  - `POST /api/v1/storage/signed-upload-url`
  - `GET /api/v1/storage/signed-read-url`
  (controller file: `backend/src/storage/storage.controller.ts`, global prefix in `backend/src/main.ts`).
- Environment dependencies: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`.

## Database integration

### PostgreSQL (Supabase-hosted)
- ORM: Prisma (`backend/src/prisma/prisma.service.ts`, `backend/prisma/schema.prisma`).
- Datasource config in `backend/prisma/schema.prisma`:
  - `provider = "postgresql"`
  - `url = env("DATABASE_URL")` (pooler runtime)
  - `directUrl = env("DIRECT_URL")` (direct connection for migrations/schema ops)
- Domain models mapped in Prisma include `User`, `Workspace`, `Patient`, `Case`, `Session`, etc. (`backend/prisma/schema.prisma`).
- CRUD access implemented through injected `PrismaService` in:
  - `backend/src/workspaces/workspaces.service.ts`
  - `backend/src/patients/patients.service.ts`
  - `backend/src/cases/cases.service.ts`
  - `backend/src/auth/auth.service.ts` (user upsert after auth).

## Authentication and authorization integration
- Identity provider: Supabase Auth.
- API login/register are brokered through backend, not direct from current frontend code (`backend/src/auth/auth.controller.ts`, `backend/src/auth/auth.service.ts`).
- Protected API access model:
  - Client sends `Authorization: Bearer <accessToken>`.
  - Guard verifies JWT signature against Supabase JWKS.
  - Parsed user claims attached to request via `request.user` (`backend/src/common/auth/supabase-auth.guard.ts`).
- Current authorization depth: authentication guard exists, but no explicit per-workspace RBAC policy layer found in controllers/services.

## Webhooks and event integrations
- No inbound webhook endpoints detected:
  - no `@Controller('webhooks')` patterns,
  - no signature verification middleware,
  - no provider webhook SDK usage in `backend/src/`.
- No outbound webhook delivery mechanism detected (no queue/dispatcher module for webhook callbacks).

## Frontend-to-backend integration status
- Frontend app code (`app/(tabs)/index.tsx`, `app/(tabs)/explore.tsx`) is currently scaffold/demo and does not yet call backend APIs.
- Integration contract is documented in `README.md` and `docs/SETUP_SUPABASE.md` with base URL `http://localhost:4000/api/v1`.

## Environment contract for integrations
- Integration-critical env vars are declared/validated in:
  - `backend/.env.example`
  - `backend/src/config/env.validation.ts`
- Variables referenced by backend integration code:
  - `DATABASE_URL`, `DIRECT_URL` (Prisma/Postgres)
  - `SUPABASE_URL`, `SUPABASE_ANON_KEY` (Auth client)
  - `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET` (Storage signed URLs)
  - `CORS_ORIGIN` (cross-origin frontend access)

## Not detected (important for planning)
- No Firebase/Auth0/Clerk/Cognito providers.
- No Stripe/Pagar.me/PayPal integrations.
- No email/SMS provider integrations (SendGrid, SES, Twilio, etc.).
- No S3-native SDK usage in runtime code despite extra S3-like keys present in local `backend/.env` key list.
- No GraphQL/gRPC integrations; HTTP REST controllers only (`backend/src/*/*.controller.ts`).
