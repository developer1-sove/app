---
phase: 01
slug: acesso-e-workspaces
status: draft
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-05
updated: 2026-03-05
---

# Phase 01 — Validation Strategy

> Contrato de validação por tarefa e por wave para reduzir latência de feedback durante execução.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | jest 30.x (backend) |
| **Config file** | `backend/package.json` (jest) + `backend/test/jest-e2e.json` |
| **Quick run command** | `npm --prefix backend run test -- --runInBand auth workspaces` |
| **Full suite command** | `npm --prefix backend run test -- --runInBand && npm --prefix backend run test:e2e -- --runInBand` |
| **Estimated runtime** | ~120 segundos |

---

## Sampling Rate

- **Após cada task:** executar o `verify` Nyquist da própria task (priorizando unit/integration rápidos).
- **Após cada wave:** executar `npm --prefix backend run test -- --runInBand auth workspaces`.
- **Antes de concluir a fase:** executar suíte completa com e2e.
- **Latência máxima de feedback:** 180 segundos.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 01-01-T1 | 01-01 | 0 | AUTH-01..04 | unit | `npm --prefix backend run test -- --runInBand auth` | ✅ | ✅ green |
| 01-01-T2 | 01-01 | 0 | WORK-01..04 | unit | `npm --prefix backend run test -- --runInBand workspaces` | ✅ | ✅ green |
| 01-01-T3 | 01-01 | 0 | WORK-03, WORK-04 | e2e infra | `npm --prefix backend run test:e2e -- --runInBand phase1-auth-workspace --testPathPatterns=phase1-auth-workspace` | ✅ | ✅ green |
| 01-02-T2 | 01-02 | 1 | AUTH-02 | unit | `npm --prefix backend run test -- --runInBand auth --testNamePattern="resend|confirmation"` | ✅ | ⬜ pending |
| 01-03-T1 | 01-03 | 2 | WORK-01 | unit | `npm --prefix backend run test -- --runInBand workspaces --testNamePattern="create|list"` | ✅ | ⬜ pending |
| 01-04-T2 | 01-04 | 3 | WORK-04 | unit/integration | `npm --prefix backend run test -- --runInBand workspaces --testNamePattern="role|admin|403"` | ✅ | ⬜ pending |
| 01-04-T3 | 01-04 | 3 | AUTH-01..04, WORK-01..04 | e2e | `npm --prefix backend run test:e2e -- --runInBand phase1-auth-workspace` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements (Explícita)

- [x] `backend/src/auth/auth.service.spec.ts` — stubs para AUTH-01..04
- [x] `backend/src/workspaces/workspaces.service.spec.ts` — stubs para WORK-01..04
- [x] `backend/test/phase1-auth-workspace.e2e-spec.ts` — fluxo auth/workspace da fase
- [x] `backend/test/jest-e2e.json` — compatibilidade ESM (`jose`) e prefixo `/api/v1`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| UX de erro amigável no app (login/cadastro) | AUTH-01, AUTH-02 | Tom e clareza de mensagem dependem da UI final | Forçar credenciais inválidas e validar cópia/estado visual |
| Reenvio de confirmação de e-mail na tela dedicada | AUTH-02 | Necessita validar feedback visual e cooldown | Cadastrar usuário pendente, abrir tela de confirmação e acionar reenvio |
| Persistência de último workspace no retorno ao app | WORK-02 | Exige validação entre reinícios no dispositivo | Login, selecionar workspace, fechar/reabrir app e confirmar contexto |

---

## Validation Sign-Off

- [x] All tasks have Nyquist verify (`<verify><automated>...</automated></verify>`) or Wave 0 dependency
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all previously missing references
- [x] No watch-mode flags
- [x] Feedback latency < 180s (priorizando testes rápidos por tarefa)
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending execução das waves
