# Testing Patterns

**Analysis Date:** 2026-03-04

## Test Framework

**Runner:**
- Jest is the only configured test runner in this repository (`backend/package.json`).
- Backend unit-test config is embedded in `backend/package.json` (`jest` key, `testRegex: .*\.spec\.ts$`, `rootDir: src`).
- Backend e2e config is in `backend/test/jest-e2e.json` (`testRegex: .e2e-spec.ts$`, `testEnvironment: node`).
- No frontend test runner configuration (no Vitest/Jest config in root app code) was found.

**Assertion Library:**
- Jest built-in `expect` is used for assertions.
- `supertest` is used for HTTP-level expectations in e2e (`backend/test/app.e2e-spec.ts`).

**Run Commands:**
```bash
npm --prefix backend run test           # Run backend Jest tests
npm --prefix backend run test:watch     # Watch mode
npm --prefix backend run test:cov       # Coverage report
npm --prefix backend run test:e2e       # E2E suite via backend/test/jest-e2e.json
```

## Test File Organization

**Location:**
- E2E tests are currently under `backend/test/`.
- No `*.spec.ts` or `*.test.ts` files currently exist inside `backend/src/`.
- No tests were found in `app/`, `components/`, or `hooks/`.

**Naming:**
- Existing e2e file follows `*.e2e-spec.ts`: `backend/test/app.e2e-spec.ts`.
- Unit/integration naming conventions are configured but not currently exercised by actual files.

**Structure:**
```text
backend/
  src/
    auth/
    cases/
    patients/
    storage/
    workspaces/
    ...
  test/
    app.e2e-spec.ts
    jest-e2e.json
```

## Test Structure

**Suite Organization:**
```typescript
describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer()).get('/').expect(200).expect('Hello World!');
  });
});
```
Source: `backend/test/app.e2e-spec.ts`.

**Patterns:**
- Current e2e style initializes a full Nest application in `beforeEach`.
- Assertions are chain-style `supertest` expectations.
- `afterEach`/`afterAll` teardown hooks are not currently used in the existing test file.

## Mocking

**Framework:**
- Jest mocking APIs are available by framework choice, but not used in the current test suite.
- No `jest.mock`, spies, or manual module mocks were found.

**Patterns:**
- No established mock/fake factory pattern exists yet.
- Current e2e test uses real module wiring (`AppModule`) rather than replacing dependencies.

**What to Mock (inferred next-step pattern from architecture):**
- External service boundaries in backend services:
- Supabase auth/storage client calls in `backend/src/auth/auth.service.ts` and `backend/src/storage/storage.service.ts`.
- Prisma client calls in service unit tests (`backend/src/*/*.service.ts`).

**What NOT to Mock (inferred):**
- Pure DTO validation contracts (`backend/src/**/dto/*.ts`) can be tested directly with validation pipeline.
- Lightweight pure UI helpers/hooks (for example `hooks/use-theme-color.ts`) can be tested without network mocks.

## Fixtures and Factories

**Current State:**
- No shared fixture directory (for example `backend/test/fixtures/`) exists.
- No factory helpers were found for domain objects like workspace/patient/case payloads.

**Observed Inline Data Style:**
- Existing test keeps data inline and minimal (`backend/test/app.e2e-spec.ts`).

## Coverage

**Requirements:**
- Coverage generation is configured (`npm --prefix backend run test:cov`).
- No explicit minimum coverage thresholds (for example `coverageThreshold`) were found in `backend/package.json` or `backend/test/jest-e2e.json`.
- No CI enforcement for coverage targets is visible in repository files scanned.

**Configuration:**
- Backend Jest config sets `collectCoverageFrom: ["**/*.(t|j)s"]` and `coverageDirectory: ../coverage` in `backend/package.json`.
- Effective coverage is currently expected to be low/empty for backend source modules because only one e2e test exists and there are no `src/**/*.spec.ts` tests.

**View Coverage:**
```bash
npm --prefix backend run test:cov
# Report output directory: backend/coverage (relative to backend config)
```

## Test Types

**Unit Tests:**
- Framework support exists (`testRegex: .*\.spec\.ts$`), but no unit test files are present.
- No established unit-test style for services/controllers is yet in place.

**Integration Tests:**
- No dedicated integration test suite (for example DB-backed module tests) was found.

**E2E Tests:**
- Present but minimal: one file (`backend/test/app.e2e-spec.ts`).
- Uses full Nest application bootstrapping with `@nestjs/testing` and `supertest`.
- Test currently targets `GET /`, while API runtime sets global prefix `api/v1` and implemented controller route is `GET /health` (see `backend/src/main.ts` and `backend/src/health/health.controller.ts`), indicating possible drift in test relevance.

## Common Patterns

**Async Testing:**
- Async initialization with `await` in `beforeEach` is the only observed async pattern (`backend/test/app.e2e-spec.ts`).

**Error Testing:**
- No explicit exception-path tests currently exist for auth/storage/workspace/patient/case flows.

**Snapshot Testing:**
- Snapshot tests are not used.

## Current Testing Posture (Summary)

- Testing infrastructure is partially prepared in backend, but practical coverage is very limited.
- Frontend currently has no automated test setup.
- No mocking/factory conventions are established yet; these should be defined when first unit/integration suites are introduced.
- Most business-critical behavior in `backend/src/auth`, `backend/src/workspaces`, `backend/src/patients`, `backend/src/cases`, and `backend/src/storage` is presently untested by automated suites.

*Testing analysis: 2026-03-04*
*Update when test patterns change*
