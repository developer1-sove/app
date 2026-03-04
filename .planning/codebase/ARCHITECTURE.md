# Architecture

**Analysis Date:** 2026-03-04

## Pattern Overview

**Overall:** Monorepo with split frontend app shell and backend layered API, using Supabase as external auth/storage/database infrastructure.

**Key Characteristics:**
- Two runtime entry surfaces in one repository: Expo app (`app/`) and NestJS API (`backend/src/`).
- Backend follows module-driven layered pattern: controller -> service -> Prisma/external client.
- Authentication is token-based at API boundary, with JWT verification against Supabase JWKS.
- Domain model is centralized in Prisma schema and consumed through `PrismaService`.

## Layers

**Frontend Presentation Layer:**
- Purpose: Render mobile/web UI and route users through Expo Router screens.
- Contains: Route screens, tab/stack layout, themed UI primitives.
- Location examples: `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`, `components/themed-text.tsx`.
- Depends on: Expo Router/navigation, hooks/theme helpers, UI components.
- Used by: Native/web runtime via `expo-router/entry` in `package.json`.

**Frontend UI Foundation Layer:**
- Purpose: Reusable rendering primitives and cross-platform behavior wrappers.
- Contains: Themed wrappers, icon abstraction by platform, haptic tab button, parallax view.
- Location examples: `components/themed-view.tsx`, `components/ui/icon-symbol.tsx`, `components/ui/icon-symbol.ios.tsx`, `hooks/use-theme-color.ts`.
- Depends on: React Native, Expo packages (`expo-symbols`, `expo-haptics`, `react-native-reanimated`).
- Used by: Route components under `app/`.

**API Transport Layer (Backend Controllers + Guards):**
- Purpose: Expose HTTP endpoints, enforce auth, parse DTOs, delegate to services.
- Contains: NestJS controllers, route decorators, guard wiring, current-user decorator.
- Location examples: `backend/src/workspaces/workspaces.controller.ts`, `backend/src/patients/patients.controller.ts`, `backend/src/common/auth/supabase-auth.guard.ts`.
- Depends on: NestJS decorators/guards, DTO classes, service layer.
- Used by: HTTP clients (mobile app/future web/admin clients).

**Application/Domain Service Layer:**
- Purpose: Implement use cases and orchestrate persistence and external providers.
- Contains: Auth/workspace/patient/case/storage services.
- Location examples: `backend/src/auth/auth.service.ts`, `backend/src/workspaces/workspaces.service.ts`, `backend/src/storage/storage.service.ts`.
- Depends on: `PrismaService`, `ConfigService`, Supabase SDK client creation.
- Used by: Controllers.

**Persistence + External Infrastructure Layer:**
- Purpose: Persist domain data and broker external platform operations.
- Contains: Prisma client wrapper and schema; Supabase Auth/Storage integration points.
- Location examples: `backend/src/prisma/prisma.service.ts`, `backend/prisma/schema.prisma`, `backend/prisma/init_schema.sql`.
- Depends on: Postgres (Supabase), environment configuration.
- Used by: Service layer.

**Configuration/Boundary Validation Layer:**
- Purpose: Validate runtime config and request payloads at application boundaries.
- Contains: zod env schema, global validation pipe, class-validator DTOs.
- Location examples: `backend/src/config/env.validation.ts`, `backend/src/main.ts`, `backend/src/auth/dto/register.dto.ts`.
- Depends on: `zod`, `class-validator`, Nest pipes.
- Used by: Bootstrap and all inbound API requests.

## Data Flow

**Auth Registration/Login Flow:**

1. Client calls `POST /api/v1/auth/register` or `POST /api/v1/auth/login` (`backend/src/auth/auth.controller.ts`).
2. DTO validation is applied by global `ValidationPipe` in `backend/src/main.ts`.
3. `AuthService` calls Supabase Auth (`createClient(...).auth.signUp/signInWithPassword`) in `backend/src/auth/auth.service.ts`.
4. Service upserts internal user projection to Prisma `User` table (`backend/prisma/schema.prisma`).
5. API returns access/refresh token payload to client.

**Protected CRUD Flow (Workspaces/Patients/Cases):**

1. Client sends Bearer token to guarded endpoint like `GET /api/v1/workspaces`.
2. `SupabaseAuthGuard` verifies JWT via remote JWKS (`backend/src/common/auth/supabase-auth.guard.ts`).
3. Controller injects user identity via `@CurrentUser()` when needed.
4. Service executes Prisma query/mutation (`workspaceMember.findMany`, `patient.create`, `case.findMany`).
5. Result is returned as JSON through Nest response pipeline.

**Storage Signed URL Flow:**

1. Client calls `POST /api/v1/storage/signed-upload-url` or `GET /api/v1/storage/signed-read-url`.
2. Controller delegates to `StorageService` (`backend/src/storage/storage.controller.ts`).
3. Service uses service-role Supabase client to call Storage signed URL APIs (`backend/src/storage/storage.service.ts`).
4. API returns short-lived URL/token metadata to client.

**State Management:**
- Frontend: local component state/hooks only (no global state container).
- Backend: stateless request handling; persistent state in Postgres through Prisma.
- Auth state: bearer token provided per request and validated server-side.

## Key Abstractions

**Nest Module as Feature Boundary:**
- Purpose: Group controller + service by domain slice.
- Examples: `backend/src/workspaces/workspaces.module.ts`, `backend/src/patients/patients.module.ts`, `backend/src/storage/storage.module.ts`.
- Pattern: Feature module encapsulation with dependency injection.

**Controller/Service Split:**
- Purpose: Keep transport concerns separate from business/persistence orchestration.
- Examples: `backend/src/cases/cases.controller.ts` + `backend/src/cases/cases.service.ts`.
- Pattern: Thin controller, service-oriented use-case handling.

**PrismaService Singleton via Global Module:**
- Purpose: Shared DB access client across all backend services.
- Examples: `backend/src/prisma/prisma.module.ts`, `backend/src/prisma/prisma.service.ts`.
- Pattern: Injectable singleton (global provider).

**DTO Boundary Contracts:**
- Purpose: Typed validation/normalization of incoming payloads.
- Examples: `backend/src/workspaces/dto/create-workspace.dto.ts`, `backend/src/cases/dto/create-case.dto.ts`.
- Pattern: Declarative validation with decorators.

**Route-File Convention (Expo Router):**
- Purpose: Map filesystem entries to navigable screens.
- Examples: `app/(tabs)/index.tsx`, `app/modal.tsx`, `app/_layout.tsx`.
- Pattern: File-system routing with layout grouping.

## Entry Points

**Frontend App Entry:**
- Location: `package.json` (`"main": "expo-router/entry"`).
- Triggers: `npm start`, `npm run ios`, `npm run android`, `npm run web`.
- Responsibilities: Boot Expo runtime and resolve route tree under `app/`.

**Backend HTTP Entry:**
- Location: `backend/src/main.ts`.
- Triggers: `npm run backend:start:dev` (root) / `npm run start:dev` (backend).
- Responsibilities: Create Nest app, set `/api/v1` prefix, CORS, validation pipe, listen on `PORT`.

**Database Schema Entry:**
- Location: `backend/prisma/schema.prisma`.
- Triggers: `npm run backend:db:push`, `npm run backend:prisma:generate`.
- Responsibilities: Define canonical data model and generated Prisma client surface.

## Error Handling

**Strategy:** Boundary validation + framework exceptions in services/guards; no centralized custom exception filter yet.

**Patterns:**
- Guard rejects missing/invalid JWT with `UnauthorizedException` (`backend/src/common/auth/supabase-auth.guard.ts`).
- Service-level integration failures mapped to `BadRequestException`/`UnauthorizedException` (`backend/src/storage/storage.service.ts`, `backend/src/auth/auth.service.ts`).
- Input contract violations fail early via global `ValidationPipe` and DTO decorators.

## Cross-Cutting Concerns

**Validation:**
- Environment validation at startup with zod (`backend/src/config/env.validation.ts`).
- Request DTO validation across endpoints via global Nest validation pipe (`backend/src/main.ts`).

**Authentication:**
- Route protection with `@UseGuards(SupabaseAuthGuard)` on workspace/patient/case/storage controllers.
- Token issuer/JWKS anchored to `SUPABASE_URL`.

**Configuration:**
- `ConfigModule.forRoot({ isGlobal: true, validate: validateEnv })` in `backend/src/app.module.ts`.
- Client and server runtime settings split between root `app.json` and backend `.env`/zod schema.

**Observability/Logging:**
- Minimal default Nest logging; no structured logger or tracing module currently wired.

---

*Architecture analysis: 2026-03-04*
*Update when major patterns change*
