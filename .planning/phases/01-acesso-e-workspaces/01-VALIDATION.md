---
phase: 01
slug: acesso-e-workspaces
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-05
---

# Phase 01 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | jest 30.x (backend) |
| **Config file** | `backend/package.json` (jest) + `backend/test/jest-e2e.json` |
| **Quick run command** | `npm --prefix backend run test -- --runInBand auth workspaces` |
| **Full suite command** | `npm --prefix backend run test -- --runInBand && npm --prefix backend run test:e2e -- --runInBand` |
| **Estimated runtime** | ~120 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm --prefix backend run test -- --runInBand auth workspaces`
- **After every plan wave:** Run `npm --prefix backend run test -- --runInBand && npm --prefix backend run test:e2e -- --runInBand`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 180 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 01-01-01 | 01 | 0 | AUTH-01, AUTH-02 | unit | `npm --prefix backend run test -- --runInBand auth` | ❌ W0 | ⬜ pending |
| 01-01-02 | 01 | 0 | AUTH-03, AUTH-04 | integration | `npm --prefix backend run test -- --runInBand auth` | ❌ W0 | ⬜ pending |
| 01-01-03 | 01 | 0 | WORK-01, WORK-02 | unit | `npm --prefix backend run test -- --runInBand workspaces` | ❌ W0 | ⬜ pending |
| 01-01-04 | 01 | 0 | WORK-03, WORK-04 | e2e | `npm --prefix backend run test:e2e -- --runInBand` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `backend/src/auth/auth.service.spec.ts` — stubs para AUTH-01..04
- [ ] `backend/src/workspaces/workspaces.service.spec.ts` — stubs para WORK-01..04
- [ ] `backend/test/phase1-auth-workspace.e2e-spec.ts` — fluxo auth/workspace para fase 1
- [ ] Ajustar `backend/test/jest-e2e.json` para compatibilidade ESM (`jose`) e prefixo `/api/v1`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| UX de erro amigável no app (login/cadastro) | AUTH-01, AUTH-02 | Mensagem e tom visual dependem de UI final mobile | Executar app, forçar credenciais inválidas e validar cópia/estado visual |
| Persistência de último workspace no retorno ao app | WORK-02 | Exige validação do comportamento entre reinícios no dispositivo | Login, selecionar workspace, fechar/reabrir app e confirmar contexto carregado |
| Indicador persistente de workspace ativo | WORK-02 | Validação visual cross-screen | Navegar entre telas principais e confirmar exibição consistente do workspace |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 180s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
