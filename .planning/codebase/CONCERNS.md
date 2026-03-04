# Codebase Concerns

**Analysis Date:** 2026-03-04

## Tech Debt

**Authorization model is authentication-only (no RBAC/ownership enforcement):**
- Issue: Protected routes only require a valid JWT, but business authorization is not enforced per workspace/patient/case.
- Files: `backend/src/patients/patients.controller.ts`, `backend/src/patients/patients.service.ts`, `backend/src/cases/cases.controller.ts`, `backend/src/cases/cases.service.ts`, `backend/src/storage/storage.controller.ts`
- Why: Backend foundation prioritized endpoint availability before policy layer.
- Impact: Cross-tenant data access is possible when IDs are known; future features will duplicate ad-hoc checks unless centralized.
- Fix approach: Introduce authorization service/policies (workspace membership + role checks) and enforce on every read/write path.

**Domain model is broader than implemented API surface:**
- Issue: Prisma includes `photo_templates`, `template_angles`, `sessions`, `session_photos`, `results`, and `consents`, but modules/endpoints are missing.
- Files: `backend/prisma/schema.prisma`, `backend/src/app.module.ts`
- Why: Schema-first modeling done before full module rollout.
- Impact: Partial workflows and dead schema branches increase maintenance and migration risk.
- Fix approach: Either implement missing modules or trim schema to currently supported capabilities.

**Frontend remains starter template and is not integrated with backend APIs:**
- Issue: App screens are Expo starter content and do not consume API/auth/storage flows.
- Files: `app/(tabs)/index.tsx`, `app/(tabs)/explore.tsx`, `app/modal.tsx`
- Why: Backend track progressed before product UI integration.
- Impact: End-to-end behavior cannot be validated from the shipped app; integration debt grows.
- Fix approach: Replace starter routes with auth/workspace/patient/case flows and wire API client + token handling.

## Known Bugs

**Backend e2e test suite fails before running any test:**
- Symptoms: `npm --prefix backend run test:e2e` fails with `SyntaxError: Unexpected token 'export'` from `jose`.
- Trigger: Running `npm --prefix backend run test:e2e`.
- Files: `backend/test/jest-e2e.json`, `backend/src/common/auth/supabase-auth.guard.ts`
- Workaround: None committed.
- Root cause: Current e2e Jest transform setup does not handle ESM dependency loading path used by `jose`.

**e2e test assertions target removed/default Nest route behavior:**
- Symptoms: Test expects `GET /` => `Hello World!`, but app uses prefixed routes and health endpoint.
- Trigger: Running the included test in `backend/test/app.e2e-spec.ts`.
- Files: `backend/test/app.e2e-spec.ts`, `backend/src/main.ts`, `backend/src/health/health.controller.ts`
- Workaround: Manual API testing via `/api/v1/health` and feature endpoints.
- Root cause: Scaffold test was not updated after modularization and global prefix setup.

**Signed read URL endpoint accepts unsanitized TTL input:**
- Symptoms: Non-numeric or negative `expiresInSeconds` flows into service call and can cause inconsistent failures.
- Trigger: `GET /api/v1/storage/signed-read-url?path=...&expiresInSeconds=abc`.
- Files: `backend/src/storage/storage.controller.ts`, `backend/src/storage/storage.service.ts`
- Workaround: Client must provide a valid positive integer.
- Root cause: Query params are not DTO-validated and numeric parsing is permissive (`Number(...)`).

## Security Considerations

**IDOR risk on patient and case queries/mutations:**
- Risk: Authenticated users can query/create resources for arbitrary `workspaceId`/`patientId` values.
- Files: `backend/src/patients/patients.controller.ts`, `backend/src/patients/patients.service.ts`, `backend/src/cases/cases.controller.ts`, `backend/src/cases/cases.service.ts`
- Current mitigation: JWT verification only (`SupabaseAuthGuard`), no ownership check in service layer.
- Recommendations: Enforce workspace membership and role checks on every patient/case read/write.

**Storage privilege escalation path through service role client:**
- Risk: Any authenticated user can request signed upload/read URLs for arbitrary bucket/path, while backend uses `SUPABASE_SERVICE_ROLE_KEY`.
- Files: `backend/src/storage/storage.controller.ts`, `backend/src/storage/storage.service.ts`
- Current mitigation: Endpoint requires valid user token.
- Recommendations: Remove user-controlled `bucket`, enforce path prefixing by workspace/user, validate MIME/extension, and audit URL issuance.

**Permissive CORS fallback can expose API broadly if env is misconfigured:**
- Risk: If `CORS_ORIGIN` is absent, API allows `*` origins.
- File: `backend/src/main.ts`
- Current mitigation: Optional env field exists.
- Recommendations: Make `CORS_ORIGIN` required in production and fail startup when missing.

**No rate limiting or abuse controls on auth/storage endpoints:**
- Risk: Brute-force login attempts and signed URL abuse.
- Files: `backend/src/auth/auth.controller.ts`, `backend/src/storage/storage.controller.ts`, `backend/src/main.ts`
- Current mitigation: None in code.
- Recommendations: Add throttling (`@nestjs/throttler`), IP/user quotas, and structured security logging.

## Performance Bottlenecks

**List endpoints are unpaginated and can degrade linearly with tenant size:**
- Problem: `findMany` calls return full sets; cases also eagerly include sessions.
- Files: `backend/src/patients/patients.service.ts`, `backend/src/cases/cases.service.ts`
- Measurement: No instrumentation in repo; query cardinality is currently unbounded by API contract.
- Cause: No cursor/page parameters or max limits in controller/service.
- Improvement path: Add pagination + filters + max bounds; move heavy relations behind explicit include flags.

**Schema lacks explicit indexes for common foreign-key filter paths:**
- Problem: frequent filters on `workspaceId`, `patientId`, `caseId`, etc. may become slow at scale.
- Files: `backend/prisma/init_schema.sql`, `backend/prisma/schema.prisma`
- Measurement: Initial SQL creates only unique indexes (no explicit FK/search indexes).
- Cause: Minimal initial migration focused on constraints, not query optimization.
- Improvement path: Add indexes for high-frequency predicates (`patients.workspaceId`, `cases.patientId`, `sessions.caseId`, etc.).

**No caching layer for repeated membership/data reads:**
- Problem: Every protected data flow performs direct DB lookups.
- Files: `backend/src/workspaces/workspaces.service.ts`, `backend/src/patients/patients.service.ts`, `backend/src/cases/cases.service.ts`
- Measurement: No cache abstraction exists in backend modules.
- Cause: Early-stage architecture without read optimization.
- Improvement path: Introduce selective cache for membership checks and hot read endpoints after adding authorization boundaries.

## Fragile Areas

**Authorization logic is scattered and implicit:**
- Why fragile: Business rules are absent from controllers/services, so future contributors may add endpoints with inconsistent protection.
- Common failures: New endpoints secured by auth guard only, missing tenant-scoped checks.
- Safe modification: Create shared authorization guard/service first, then refactor existing modules to consume it consistently.
- Test coverage: No authorization integration suite; current e2e test setup is failing.

**Storage URL generation trusts caller input:**
- Why fragile: `bucket` and `path` are caller-controlled and directly passed to privileged storage client.
- Common failures: Incorrect path scoping, unintended cross-workspace file exposure, opaque 400s on malformed input.
- Safe modification: Introduce DTO validation for read URL params and centralized path policy enforcement.
- Test coverage: No tests for storage misuse/abuse scenarios.

**Auth runtime depends on external JWKS and env correctness without resilience controls:**
- Why fragile: Token verification path depends on reachable Supabase JWKS and strict env correctness.
- Files: `backend/src/common/auth/supabase-auth.guard.ts`, `backend/src/config/env.validation.ts`
- Common failures: Auth outage during transient network/provider issues; startup/runtime failures on env drift.
- Safe modification: Add health probes for auth dependency and explicit operational runbooks for key/project rotation.
- Test coverage: No contract tests mocking JWKS failure modes.

## Scaling Limits

**API request volume scales directly with database round-trips:**
- Current capacity: Not measured in-repo.
- Limit: Unpaginated queries and no caching/rate-limit protections will degrade under tenant growth.
- Symptoms at limit: Slower p95/p99 list endpoints, higher DB CPU, increased error rates during bursts.
- Scaling path: Add pagination, indexes, throttling, and caching before production traffic growth.

**Storage signing endpoint can become a hot abuse vector:**
- Current capacity: Not measured in-repo.
- Limit: No quota controls per user/workspace.
- Symptoms at limit: High signed URL issuance, increased storage operation cost, abuse-driven load spikes.
- Scaling path: Apply per-user/workspace quotas, request auditing, and anomaly alerting.

## Dependencies at Risk

**Jest + ESM toolchain mismatch risk in backend test stack:**
- Risk: Current test stack fails against modern ESM dependency path (`jose`).
- Files: `backend/package.json`, `backend/test/jest-e2e.json`
- Impact: Regression detection is effectively disabled.
- Migration plan: Align Jest/ts-jest strategy for ESM (or move backend tests to SWC/Vitest-compatible setup).

**High-cadence framework stack with limited automated regression safety:**
- Risk: Expo/React/Nest major updates can introduce breaking behavior without sufficient tests.
- Files: `package.json`, `backend/package.json`
- Impact: Upgrade friction and late discovery of runtime defects.
- Migration plan: Establish CI with smoke/e2e checks before dependency update cycles.

## Missing Critical Features

**Workspace-level RBAC enforcement:**
- Problem: Role enum exists but not enforced in patient/case/storage flows.
- Files: `backend/src/common/enums/role.enum.ts`, `backend/src/workspaces/workspaces.service.ts`
- Current workaround: Rely on authenticated user context only.
- Blocks: Secure multi-tenant production release.
- Implementation complexity: Medium.

**Operational audit trail for sensitive data and file access:**
- Problem: No immutable log path for who accessed/changed patient/case/storage records.
- Files: `backend/src/patients/patients.service.ts`, `backend/src/cases/cases.service.ts`, `backend/src/storage/storage.service.ts`
- Current workaround: None in code.
- Blocks: Compliance posture and incident response quality.
- Implementation complexity: Medium to high.

**Frontend product workflows (auth/workspace/patient/case) are not implemented:**
- Problem: UI still ships starter/demo routes.
- Files: `app/(tabs)/index.tsx`, `app/(tabs)/explore.tsx`
- Current workaround: Backend tested manually via API calls.
- Blocks: End-user validation and realistic integration testing.
- Implementation complexity: High.

## Test Coverage Gaps

**Authorization boundary tests are missing:**
- What's not tested: Cross-workspace access denial for patients/cases/storage.
- Files: `backend/src/patients/*`, `backend/src/cases/*`, `backend/src/storage/*`
- Risk: Tenant isolation regressions can ship unnoticed.
- Priority: High.
- Difficulty to test: Medium (requires seeded multi-user/multi-workspace fixtures).

**Auth integration tests (register/login/token verification) are missing:**
- What's not tested: Full token lifecycle and failure modes (expired token, invalid issuer, JWKS fetch problems).
- Files: `backend/src/auth/*`, `backend/src/common/auth/supabase-auth.guard.ts`
- Risk: Runtime auth failures discovered only in manual QA/production.
- Priority: High.
- Difficulty to test: Medium.

**Storage security tests are missing:**
- What's not tested: Path policy validation, bucket restrictions, TTL bounds, and abuse behavior.
- Files: `backend/src/storage/storage.controller.ts`, `backend/src/storage/storage.service.ts`
- Risk: Security regressions and costly storage misuse.
- Priority: High.
- Difficulty to test: Medium.

**Current e2e suite is not a safety net:**
- What's not tested: Real API routes (`/api/v1/health`, auth, workspace, patient, case, storage).
- File: `backend/test/app.e2e-spec.ts`
- Risk: False confidence from outdated/failed scaffolding tests.
- Priority: High.
- Difficulty to test: Low to medium once test harness is fixed.

---

*Concerns audit: 2026-03-04*
*Update as issues are fixed or new ones discovered*
