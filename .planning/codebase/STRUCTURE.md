# Codebase Structure

**Analysis Date:** 2026-03-04

## Directory Layout

```text
app1/
├── app/                    # Expo Router screens and navigation layouts
│   └── (tabs)/            # Tab group routes (`index.tsx`, `explore.tsx`, `_layout.tsx`)
├── assets/                 # Static app assets (icons, splash, logos)
│   └── images/            # PNG image resources used by Expo config and screens
├── backend/                # NestJS API application
│   ├── src/               # Runtime source modules/controllers/services
│   ├── prisma/            # Prisma schema and SQL bootstrap artifacts
│   ├── test/              # E2E test scaffold and Jest e2e config
│   └── dist/              # Build output (compiled backend code)
├── components/             # Reusable UI components and UI primitives
│   └── ui/                # UI-specific subcomponents (collapsible, icon abstraction)
├── constants/              # Shared constants/theme tokens
├── docs/                   # Project documentation and runbooks
├── hooks/                  # Reusable React hooks for theme/color behavior
├── scripts/                # Repo helper scripts (reset utility)
├── .planning/              # Planning artifacts
│   └── codebase/          # Codebase map docs (`ARCHITECTURE.md`, `STRUCTURE.md`, etc.)
├── app.json                # Expo app configuration
├── package.json            # Root app scripts and frontend dependencies
├── tsconfig.json           # Root TypeScript config (frontend)
└── eslint.config.js        # Root ESLint config (Expo preset)
```

## Directory Purposes

**`app/`:**
- Purpose: Route-level UI and navigation for Expo Router.
- Contains: Screen files (`*.tsx`) and `_layout.tsx` layout wrappers.
- Key files: `app/_layout.tsx`, `app/modal.tsx`, `app/(tabs)/_layout.tsx`.
- Subdirectories: `app/(tabs)/` for grouped tab navigation screens.

**`components/`:**
- Purpose: Reusable presentation components used by routes.
- Contains: Themed wrappers, behavior components, platform abstraction components.
- Key files: `components/themed-text.tsx`, `components/parallax-scroll-view.tsx`, `components/haptic-tab.tsx`.
- Subdirectories: `components/ui/` for reusable UI widgets and icon abstraction.

**`hooks/`:**
- Purpose: Shared hook logic for color scheme and theme value resolution.
- Contains: Platform-specific and generic hooks.
- Key files: `hooks/use-color-scheme.ts`, `hooks/use-color-scheme.web.ts`, `hooks/use-theme-color.ts`.
- Subdirectories: None (flat).

**`constants/`:**
- Purpose: Shared UI constants/tokens.
- Contains: Theme colors/font mappings.
- Key files: `constants/theme.ts`.
- Subdirectories: None.

**`backend/src/`:**
- Purpose: API runtime code organized by feature modules.
- Contains: `*.module.ts`, `*.controller.ts`, `*.service.ts`, DTO classes, common auth utilities.
- Key files: `backend/src/main.ts`, `backend/src/app.module.ts`, `backend/src/common/auth/supabase-auth.guard.ts`.
- Subdirectories: Domain modules (`auth/`, `workspaces/`, `patients/`, `cases/`, `storage/`), infrastructure (`prisma/`, `config/`, `common/`).

**`backend/prisma/`:**
- Purpose: Data model source of truth and SQL bootstrap snapshot.
- Contains: Prisma schema + SQL init script.
- Key files: `backend/prisma/schema.prisma`, `backend/prisma/init_schema.sql`.
- Subdirectories: None.

**`backend/test/`:**
- Purpose: Backend e2e test files and Jest e2e config.
- Contains: `*.e2e-spec.ts`, `jest-e2e.json`.
- Key files: `backend/test/app.e2e-spec.ts`, `backend/test/jest-e2e.json`.
- Subdirectories: None.

**`docs/`:**
- Purpose: Human documentation for setup, architecture snapshot, runbook, and status.
- Contains: Markdown docs plus one `.docx` planning artifact.
- Key files: `docs/SETUP_SUPABASE.md`, `docs/PROJECT_RUNBOOK.md`, `docs/IMPLEMENTATION_STATUS.md`.
- Subdirectories: None.

**`scripts/`:**
- Purpose: Repository-level operational scripts.
- Contains: Node script for resetting Expo starter layout.
- Key files: `scripts/reset-project.js`.
- Subdirectories: None.

## Key File Locations

**Entry Points:**
- `package.json` - Frontend runtime entry declaration (`expo-router/entry`) and root orchestration scripts.
- `app/_layout.tsx` - Root Expo Router stack definition.
- `backend/src/main.ts` - NestJS bootstrap and API server entry.
- `backend/src/app.module.ts` - Root backend module graph composition.

**Configuration:**
- `app.json` - Expo app metadata, plugins, native/web behavior.
- `tsconfig.json` - Root TS settings + `@/*` alias for frontend.
- `eslint.config.js` - Frontend lint config (Expo flat preset).
- `backend/tsconfig.json` - Backend TypeScript compiler options.
- `backend/eslint.config.mjs` - Backend lint and Prettier integration.
- `backend/nest-cli.json` - Nest build/sourceRoot behavior.
- `backend/src/config/env.validation.ts` - Runtime environment schema validation.

**Core Logic:**
- `backend/src/*/*.controller.ts` - HTTP route boundary.
- `backend/src/*/*.service.ts` - Use case orchestration and external/database calls.
- `backend/src/prisma/prisma.service.ts` - Shared DB client abstraction.
- `backend/prisma/schema.prisma` - Domain entity definitions and relations.
- `components/` + `app/` - Frontend rendering behavior and route implementation.

**Testing:**
- `backend/test/app.e2e-spec.ts` - Existing E2E scaffold.
- `backend/test/jest-e2e.json` - E2E test runner config.

**Documentation:**
- `README.md` - Monorepo overview and quickstart.
- `docs/ARCHITECTURE.md` - Prior architecture summary.
- `docs/SETUP_SUPABASE.md` - Backend/Supabase environment setup.
- `.planning/codebase/` - Generated codebase mapping docs for planning workflows.

## Naming Conventions

**Files:**
- Frontend route files: `index.tsx`, `_layout.tsx`, `modal.tsx` under route directories (`app/`).
- Frontend component files: kebab-case (e.g., `themed-text.tsx`, `parallax-scroll-view.tsx`).
- Backend feature files: `<feature>.<role>.ts` (e.g., `workspaces.controller.ts`, `workspaces.service.ts`, `workspaces.module.ts`).
- Backend DTO files: `dto/<action>-<entity>.dto.ts` (e.g., `create-patient.dto.ts`).
- Test files: `*.e2e-spec.ts` in `backend/test/`.

**Directories:**
- Backend feature directories are pluralized domain names (`workspaces/`, `patients/`, `cases/`).
- Shared backend concerns grouped under `common/`, `config/`, `prisma/`.
- Frontend routes use Expo Router groups with parentheses (`app/(tabs)/`).

**Special Patterns:**
- `_layout.tsx` defines navigation layout scope for route subtree.
- `.ios.tsx` suffix denotes platform-specific implementation (`components/ui/icon-symbol.ios.tsx`).
- `@/*` import alias is used throughout frontend (`tsconfig.json`).

## Where to Add New Code

**New Frontend Screen/Feature:**
- Primary code: `app/` (or `app/(tabs)/` if tab-scoped route).
- Shared UI component: `components/` or `components/ui/`.
- Hooks/constants: `hooks/` and `constants/` when reused.

**New Backend Domain Module:**
- Implementation: `backend/src/<feature>/` with controller/service/module trio.
- DTO contracts: `backend/src/<feature>/dto/`.
- Persistence changes: `backend/prisma/schema.prisma` (+ migration workflow).
- Auth/shared helpers if reusable: `backend/src/common/`.

**New Route/Endpoint:**
- Definition: `backend/src/<feature>/<feature>.controller.ts`.
- Handler logic: `backend/src/<feature>/<feature>.service.ts`.
- Request contract: `backend/src/<feature>/dto/*.dto.ts`.

**New Tests:**
- Backend E2E: `backend/test/`.
- Backend unit tests (conventional placement, currently sparse): alongside source as `*.spec.ts` under `backend/src/`.

**Utilities:**
- Frontend utilities: co-locate in `hooks/` or add focused utility file under `components/` if UI-tied.
- Backend cross-feature utilities: `backend/src/common/`.
- Operational scripts: `scripts/` (root) for repo automation.

## Special Directories

**`backend/dist/`:**
- Purpose: Compiled backend output.
- Source: Generated by Nest build (`npm run backend:build`).
- Committed: Currently present in working tree; treat as generated artifact.

**`backend/node_modules/` and root `node_modules/`:**
- Purpose: Installed dependencies.
- Source: Generated by npm install.
- Committed: No.

**`.planning/codebase/`:**
- Purpose: Persistent codebase map documents consumed by planning workflows.
- Source: Generated/updated by mapping workflows and agents.
- Committed: Intended to be committed in GSD workflow.

---

*Structure analysis: 2026-03-04*
*Update when directory structure changes*
