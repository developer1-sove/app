# STACK

## Monorepo shape
- Root workspace hosts a frontend app and a backend API in one repository.
- Frontend source lives in `app/`, `components/`, `hooks/`, `constants/`.
- Backend source lives in `backend/src/` with schema in `backend/prisma/schema.prisma`.
- Entrypoints are `expo-router/entry` (`package.json`) and `backend/src/main.ts`.

## Languages
- TypeScript across frontend and backend (`tsconfig.json`, `backend/tsconfig.json`).
- JavaScript only for tool/config scripts (`eslint.config.js`, `scripts/reset-project.js`).
- SQL appears in bootstrap artifacts (`backend/prisma/init_schema.sql`).

## Runtime and execution model
- Frontend runtime: Expo-managed React Native app targeting iOS, Android, and Web (`app.json`, `package.json` scripts `start`, `android`, `ios`, `web`).
- Frontend React runtime: `react@19.1.0`, `react-native@0.81.5` from root `package.json`.
- Backend runtime: Node.js with NestJS HTTP server (`backend/src/main.ts`, `backend/package.json` scripts `start:*`).
- Backend build output: compiled JS in `backend/dist/` via `nest build` (`backend/package.json`, `backend/nest-cli.json`).

## Frameworks and core libraries

### Frontend
- Expo SDK 54 (`expo@~54.0.33`) with file-based routing (`expo-router@~6.0.23`).
- Navigation stack/tabs via `@react-navigation/native`, `@react-navigation/bottom-tabs`, `expo-router`.
- UI/runtime libs: `expo-image`, `expo-haptics`, `expo-splash-screen`, `react-native-reanimated`, `react-native-gesture-handler`.
- Example route/layout files: `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`.

### Backend
- NestJS 11 app structure (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`) in `backend/package.json`.
- Config and validation pipeline:
  - `@nestjs/config` (`backend/src/app.module.ts`)
  - `zod` for env schema (`backend/src/config/env.validation.ts`)
  - `class-validator`/`class-transformer` for DTO validation (`backend/src/main.ts`, DTO files under `backend/src/**/dto/`).
- Data layer: Prisma ORM (`@prisma/client`, `prisma`) with PostgreSQL datasource (`backend/prisma/schema.prisma`).
- Auth/JWT verification helper: `jose` (`backend/src/common/auth/supabase-auth.guard.ts`).

## Dependency management and scripts
- Package manager: npm lockfiles at root and backend (`package-lock.json`, `backend/package-lock.json`).
- Root scripts orchestrate both apps (`package.json`):
  - App lifecycle: `start`, `android`, `ios`, `web`, `lint`.
  - Backend passthrough: `backend:start:dev`, `backend:build`, `backend:prisma:generate`, `backend:db:push`, `backend:db:migrate:dev`.
- Backend scripts (`backend/package.json`):
  - App lifecycle: `start`, `start:dev`, `start:prod`, `build`.
  - DB lifecycle: `prisma:generate`, `prisma:migrate:dev`, `db:push`.
  - Test lifecycle: `test`, `test:e2e`, `test:cov`.

## Configuration model

### Frontend config
- Expo app config in `app.json`:
  - `newArchEnabled: true`
  - `experiments.typedRoutes: true`
  - `experiments.reactCompiler: true`
  - platform options for iOS/Android/Web.
- TS config extends Expo baseline (`tsconfig.json` extends `expo/tsconfig.base`).
- Alias path mapping: `@/*` to project root (`tsconfig.json`).

### Backend config
- Centralized env validation in `backend/src/config/env.validation.ts`.
- Required env vars include DB + Supabase credentials (`DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
- Optional runtime CORS allowlist via `CORS_ORIGIN` (`backend/src/main.ts`).
- Prisma datasource wired to env URLs in `backend/prisma/schema.prisma`.

## Linting, formatting, and testing stack
- Frontend linting: Expo flat ESLint config (`eslint.config.js`, `eslint-config-expo`).
- Backend linting: `typescript-eslint` + Prettier integration (`backend/eslint.config.mjs`, `backend/.prettierrc`).
- Backend unit/e2e tests: Jest + ts-jest (`backend/package.json`, `backend/test/jest-e2e.json`).
- Current e2e sample appears stale vs API prefix conventions (`backend/test/app.e2e-spec.ts` asserts `GET /` while runtime uses `/api/v1` in `backend/src/main.ts`).

## Deployment/infrastructure indicators in repo
- No Docker/Compose/Terraform manifests detected at repository root scan.
- Infrastructure coupling is service-based (Supabase) via env vars and SDKs, not infra-as-code in this repo (`backend/.env.example`, `docs/SETUP_SUPABASE.md`).

## Practical stack snapshot
- Client: Expo Router + React Native + TypeScript (`app/`, `components/`, `package.json`).
- API: NestJS + TypeScript (`backend/src/`, `backend/package.json`).
- Data/auth/storage: Supabase Postgres + Auth + Storage through Prisma and Supabase JS (`backend/prisma/schema.prisma`, `backend/src/auth/auth.service.ts`, `backend/src/storage/storage.service.ts`).
