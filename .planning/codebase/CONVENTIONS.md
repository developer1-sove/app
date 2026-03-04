# Coding Conventions

**Analysis Date:** 2026-03-04

## Naming Patterns

**Files:**
- Frontend uses lowercase/kebab-case in feature files and components: `app/modal.tsx`, `components/themed-text.tsx`, `hooks/use-theme-color.ts`.
- Expo Router structural files use framework names literally: `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`.
- Backend modules use NestJS suffix pattern with kebab-case file names: `backend/src/auth/auth.controller.ts`, `backend/src/auth/auth.service.ts`, `backend/src/auth/auth.module.ts`.
- DTOs consistently follow `*.dto.ts` naming under per-module `dto/` folders: `backend/src/patients/dto/create-patient.dto.ts`.
- Interfaces/enums are suffixed and kebab-cased at file level: `backend/src/common/auth/supabase-user.interface.ts`, `backend/src/common/enums/role.enum.ts`.
- Tests currently use e2e suffix pattern: `backend/test/app.e2e-spec.ts`.

**Functions:**
- Functions/methods are camelCase (`createSignedReadUrl`, `listByWorkspace`, `validateEnv`).
- Async service methods omit `Async` suffix (`register`, `login`, `create`, `listByPatient`).
- Controller handlers are short verb-oriented names (`list`, `create`, `login`, `register`, `check`).
- React components use PascalCase function names even when file name is kebab-case (`ThemedText` in `components/themed-text.tsx`).

**Variables:**
- Local variables use camelCase (`moduleFixture`, `targetBucket`, `colorScheme`, `scrollOffset`).
- Constants use UPPER_SNAKE_CASE for module-level values (`HEADER_HEIGHT` in `components/parallax-scroll-view.tsx`).
- Fallback/default values are typically captured in explicit locals (`const expires = ...`, `const targetBucket = ...`).

**Types:**
- Classes and type aliases use PascalCase (`CreateWorkspaceDto`, `SupabaseJwtUser`, `ThemedTextProps`).
- Interfaces/types avoid `I` prefixes (`SupabaseJwtUser`, not `ISupabaseJwtUser`).
- Prisma and domain enums are PascalCase type names with UPPER_SNAKE_CASE values in schema (`WorkspaceRole.ADMIN`, `CaseStatus.IN_PROGRESS` in `backend/prisma/schema.prisma`).

## Code Style

**Formatting:**
- Backend formatting is Prettier-driven via `backend/package.json` (`npm run format`) and ESLint Prettier plugin (`backend/eslint.config.mjs`).
- Frontend formatting is driven by Expo ESLint stack in `eslint.config.js`.
- Semicolons and single quotes are used consistently across TS/TSX files (`backend/src/main.ts`, `components/themed-view.tsx`).
- Trailing commas and multiline object/array formatting follow Prettier defaults (seen in `backend/src/main.ts`, `app/(tabs)/explore.tsx`).
- Indentation is 2 spaces in source files.

**Linting:**
- Frontend lint config: `eslint.config.js` with `eslint-config-expo/flat` and `dist/*` ignored.
- Backend lint config: `backend/eslint.config.mjs` using `@eslint/js`, `typescript-eslint` recommended type-checked rules, and `eslint-plugin-prettier/recommended`.
- Backend rule customizations:
- `@typescript-eslint/no-explicit-any` disabled.
- `@typescript-eslint/no-floating-promises` set to `warn`.
- `@typescript-eslint/no-unsafe-argument` set to `warn`.
- `prettier/prettier` enforced as `error` with `endOfLine: auto`.

## Import Organization

**Order:**
1. Framework/external imports first (`@nestjs/common`, `@supabase/supabase-js`, `react-native`).
2. Internal project modules next (`../prisma/prisma.service`, `@/hooks/use-color-scheme`).
3. Type-only imports are used where practical (`import type { SupabaseJwtUser } from '../common/auth/supabase-user.interface';`).

**Grouping:**
- Most files separate external and internal imports with one blank line (`backend/src/workspaces/workspaces.controller.ts`, `components/themed-text.tsx`).
- Imports are generally stable and readable, not strictly alphabetized everywhere.

**Path Aliases:**
- Frontend alias `@/*` maps to project root in `tsconfig.json` and is used broadly (`@/components/themed-text`, `@/constants/theme`).
- Backend uses relative imports rather than path aliases (`../common/auth/supabase-auth.guard`).

## Error Handling

**Patterns:**
- Backend services/guards throw NestJS HTTP exceptions for request-facing failures:
- `UnauthorizedException` in `backend/src/auth/auth.service.ts` and `backend/src/common/auth/supabase-auth.guard.ts`.
- `BadRequestException` in `backend/src/storage/storage.service.ts`.
- Config bootstrap validation throws plain `Error` in `backend/src/config/env.validation.ts`.
- Happy path favors early guard checks and immediate throw (`if (error || !data) { throw ... }`).

**Error Types:**
- Authentication/token validation failures map to `UnauthorizedException`.
- Storage API failures map to `BadRequestException`.
- Environment misconfiguration fails fast during startup with aggregated validation messages.

**Logging:**
- No centralized logger (`Logger`, `pino`, `winston`) is currently used in source paths.
- `console.*` usage in application/backend source is effectively absent in scanned files.
- Exception messages are the primary observable diagnostic channel today.

## Comments

**When to Comment:**
- Minimal comment density in backend; code is mostly self-descriptive through NestJS/Prisma patterns.
- Frontend starter/template files include explanatory comments where platform behavior is non-obvious (for example in `components/external-link.tsx`, `components/ui/icon-symbol.tsx`).

**JSDoc/TSDoc:**
- Not a required convention in the current codebase.
- TypeScript types and DTO decorators are relied on more than docblocks.

**TODO Comments:**
- No active TODO/FIXME comment convention observed in scanned files.

## Function Design

**Size:**
- Controller methods are intentionally thin, delegating to services (`backend/src/auth/auth.controller.ts`, `backend/src/patients/patients.controller.ts`).
- Service methods are moderate length with direct Prisma/Supabase operations (`backend/src/auth/auth.service.ts`, `backend/src/storage/storage.service.ts`).

**Parameters:**
- Backend handlers prefer explicit parameter decorators (`@Body() dto`, `@Query('workspaceId') workspaceId`).
- DTO classes are used to bundle/validate request fields in write endpoints.
- Optional arguments are used for fallback behavior (`email?: string`, `bucket?: string`).

**Return Values:**
- Services return plain objects or Prisma entities directly, without dedicated response mapper layer.
- Guard and validation functions return booleans/data or throw exceptions; no `Result<T, E>` pattern observed.

## Module Design

**Exports:**
- Backend uses class exports per NestJS file convention (`export class AuthService {}`).
- Frontend component exports are mixed:
- Named exports in utility components (`export function ThemedText`, `export function Collapsible`).
- Default exports for route screens/layout wrappers (`app/_layout.tsx`, `app/(tabs)/index.tsx`, `components/parallax-scroll-view.tsx`).

**Barrel Files:**
- No `index.ts` barrel export strategy is used across frontend/backend module folders.
- Modules are imported via explicit file paths.

## Cross-Cutting Pattern Summary

- Codebase favors framework conventions over custom architecture rules: Expo Router patterns in `app/` and NestJS module/controller/service separation in `backend/src/*`.
- Validation-first request handling is centralized through `ValidationPipe` in `backend/src/main.ts` and DTO decorators in `backend/src/**/dto/*.ts`.
- Error handling is explicit and exception-based, with low abstraction and low ceremony.
- Naming and type usage are consistent enough to support predictable extension of existing modules.

*Convention analysis: 2026-03-04*
*Update when patterns change*
