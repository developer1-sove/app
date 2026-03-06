# STACK

## Estrutura do monorepo
- O workspace raiz hospeda um app frontend e uma API backend em um único repositório.
- O código-fonte do frontend fica em `app/`, `components/`, `hooks/`, `constants/`.
- O código-fonte do backend fica em `backend/src/` com schema em `backend/prisma/schema.prisma`.
- Os entrypoints são `expo-router/entry` (`package.json`) e `backend/src/main.ts`.

## Linguagens
- TypeScript em frontend e backend (`tsconfig.json`, `backend/tsconfig.json`).
- JavaScript apenas para scripts de ferramentas/configuração (`eslint.config.js`, `scripts/reset-project.js`).
- SQL aparece em artefatos de bootstrap (`backend/prisma/init_schema.sql`).

## Runtime e modelo de execução
- Runtime do frontend: app React Native gerenciado por Expo com alvo em iOS, Android e Web (`app.json`, scripts `start`, `android`, `ios`, `web` em `package.json`).
- Runtime React do frontend: `react@19.1.0`, `react-native@0.81.5` do `package.json` raiz.
- Runtime do backend: Node.js com servidor HTTP NestJS (`backend/src/main.ts`, scripts `start:*` em `backend/package.json`).
- Saída de build do backend: JS compilado em `backend/dist/` via `nest build` (`backend/package.json`, `backend/nest-cli.json`).

## Frameworks e bibliotecas principais

### Frontend
- Expo SDK 54 (`expo@~54.0.33`) com roteamento baseado em arquivos (`expo-router@~6.0.23`).
- Navegação stack/tabs via `@react-navigation/native`, `@react-navigation/bottom-tabs`, `expo-router`.
- Bibliotecas de UI/runtime: `expo-image`, `expo-haptics`, `expo-splash-screen`, `react-native-reanimated`, `react-native-gesture-handler`.
- Arquivos de rota/layout de exemplo: `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`.

### Backend
- Estrutura de app NestJS 11 (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`) em `backend/package.json`.
- Pipeline de configuração e validação:
  - `@nestjs/config` (`backend/src/app.module.ts`)
  - `zod` para schema de env (`backend/src/config/env.validation.ts`)
  - `class-validator`/`class-transformer` para validação de DTO (`backend/src/main.ts`, arquivos DTO em `backend/src/**/dto/`).
- Camada de dados: Prisma ORM (`@prisma/client`, `prisma`) com datasource PostgreSQL (`backend/prisma/schema.prisma`).
- Helper de verificação Auth/JWT: `jose` (`backend/src/common/auth/supabase-auth.guard.ts`).

## Gerenciamento de dependências e scripts
- Gerenciador de pacotes: lockfiles npm na raiz e no backend (`package-lock.json`, `backend/package-lock.json`).
- Scripts da raiz orquestram os dois apps (`package.json`):
  - Ciclo de vida do app: `start`, `android`, `ios`, `web`, `lint`.
  - Encaminhamento para backend: `backend:start:dev`, `backend:build`, `backend:prisma:generate`, `backend:db:push`, `backend:db:migrate:dev`.
- Scripts do backend (`backend/package.json`):
  - Ciclo de vida do app: `start`, `start:dev`, `start:prod`, `build`.
  - Ciclo de vida de DB: `prisma:generate`, `prisma:migrate:dev`, `db:push`.
  - Ciclo de vida de testes: `test`, `test:e2e`, `test:cov`.

## Modelo de configuração

### Configuração de frontend
- Configuração do app Expo em `app.json`:
  - `newArchEnabled: true`
  - `experiments.typedRoutes: true`
  - `experiments.reactCompiler: true`
  - opções de plataforma para iOS/Android/Web.
- Configuração de TS estende a base do Expo (`tsconfig.json` estende `expo/tsconfig.base`).
- Mapeamento de alias de path: `@/*` para a raiz do projeto (`tsconfig.json`).

### Configuração de backend
- Validação centralizada de env em `backend/src/config/env.validation.ts`.
- Variáveis de env obrigatórias incluem credenciais de DB + Supabase (`DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
- Allowlist de CORS opcional em runtime via `CORS_ORIGIN` (`backend/src/main.ts`).
- Datasource do Prisma conectado às URLs de env em `backend/prisma/schema.prisma`.

## Stack de linting, formatação e testes
- Linting de frontend: configuração flat do ESLint do Expo (`eslint.config.js`, `eslint-config-expo`).
- Linting de backend: integração `typescript-eslint` + Prettier (`backend/eslint.config.mjs`, `backend/.prettierrc`).
- Testes unitários/e2e de backend: Jest + ts-jest (`backend/package.json`, `backend/test/jest-e2e.json`).
- O exemplo e2e atual parece desatualizado em relação às convenções de prefixo da API (`backend/test/app.e2e-spec.ts` valida `GET /` enquanto o runtime usa `/api/v1` em `backend/src/main.ts`).

## Indicadores de deploy/infraestrutura no repositório
- Nenhum manifesto Docker/Compose/Terraform detectado na varredura da raiz do repositório.
- O acoplamento de infraestrutura é baseado em serviço (Supabase) via variáveis de env e SDKs, não infra-as-code neste repositório (`backend/.env.example`, `docs/SETUP_SUPABASE.md`).

## Snapshot prático da stack
- Cliente: Expo Router + React Native + TypeScript (`app/`, `components/`, `package.json`).
- API: NestJS + TypeScript (`backend/src/`, `backend/package.json`).
- Dados/auth/storage: Supabase Postgres + Auth + Storage por meio de Prisma e Supabase JS (`backend/prisma/schema.prisma`, `backend/src/auth/auth.service.ts`, `backend/src/storage/storage.service.ts`).
