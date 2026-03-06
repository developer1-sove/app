---
phase: 01-acesso-e-workspaces
plan: "08"
subsystem: auth
tags: [auth, cold-start, react-native, expo-router, workspace, session]
requires:
  - phase: 01-acesso-e-workspaces/01-05
    provides: persistencia nativa de sessao e gate inicial de hidratacao
  - phase: 01-acesso-e-workspaces/01-07
    provides: providers de workspace e experience diaria autenticada
provides:
  - Bootstrap autenticado deterministico entre storage, client HTTP e render autenticado
  - Blindagem contra logout espurio por `401` durante cold start
  - Carga de workspaces adiada ate a sessao restaurada ficar operacional
affects: [auth, sessao-mobile, workspaces, cold-start, navegacao]
tech-stack:
  added: []
  patterns: [auth-bootstrap-readiness, unauthorized-guard-during-bootstrap, gated-workspace-load]
key-files:
  created: []
  modified:
    [
      src/session/session-provider.tsx,
      src/api/http-client.ts,
      src/workspace/workspace-provider.tsx,
      app/_layout.tsx,
      app/(tabs)/_layout.tsx,
      app/(tabs)/index.tsx,
    ]
key-decisions:
  - "Prontidao autenticada passou a exigir tres sinais explicitos: storage hidratado, client HTTP sincronizado e arvore autenticada liberada so apos esse ponto."
  - "O `http-client` so reage a `401` depois do bootstrap de auth concluir, evitando logout automatico durante corridas de cold start."
  - "A Home e o `WorkspaceProvider` passaram a depender de `isAuthReady` para impedir `refreshWorkspaces()` antes do token restaurado estar utilizavel."
patterns-established:
  - "Providers que disparam endpoints protegidos devem depender de um sinal operacional de auth, nao apenas de sessao persistida."
  - "Callbacks globais de `401` precisam respeitar fase de bootstrap para nao invalidar sessao restaurada por ordem incorreta."
requirements-completed: [AUTH-03]
duration: 3min
completed: 2026-03-06
---

# Phase 1 Plan 08: Cold Start Autenticado Summary

**Cold start autenticado no app agora reidrata sessao, sincroniza o client HTTP e so entao libera navegacao e carga inicial de workspaces.**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-06T15:44:18-03:00
- **Completed:** 2026-03-06T18:46:59Z
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments
- `SessionProvider` passou a expor estados distintos para hidratacao, sincronizacao do client HTTP e prontidao autenticada real.
- O `http-client` foi blindado para nao disparar logout automatico por `401` enquanto o bootstrap de auth ainda nao terminou.
- `WorkspaceProvider` e Home deixaram de disparar chamadas protegidas no primeiro frame de reabertura do app.

## Task Commits

Each task was committed atomically:

1. **Task 1: Tornar explícito o estado de bootstrap autenticado** - `0267cba` (feat)
2. **Task 2: Blindar o client HTTP e o logout automático durante o boot** - `cf84b85` (fix)
3. **Task 3: Adiar cargas dependentes de workspace até auth operacional** - `32f5a02` (feat)

**Plan metadata:** pending

## Files Created/Modified
- `src/session/session-provider.tsx` - estados operacionais de bootstrap, sincronismo do token e gate único de prontidão autenticada.
- `src/api/http-client.ts` - supressão de `401` durante bootstrap e reset controlado do handler global de não autorizado.
- `src/workspace/workspace-provider.tsx` - refresh de workspaces condicionado a auth operacional.
- `app/_layout.tsx` - gate raiz passou a esperar o bootstrap autenticado completo.
- `app/(tabs)/_layout.tsx` - árvore de tabs continua bloqueada enquanto o bootstrap autenticado não termina.
- `app/(tabs)/index.tsx` - Home só monta o provider de workspace depois de `isAuthReady`.

## Decisions Made
- Bootstrap de auth deixou de ser equivalente a "storage terminou"; agora requer sincronismo operacional do client antes de liberar rotas autenticadas.
- O token restaurado só fica elegível para headers `Authorization` quando `isAuthReady` está verdadeiro.
- Cargas protegidas de workspace foram movidas para trás de um gate explícito para evitar `401` transitório no cold start.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Dependências de hooks ajustadas após separar os estados de bootstrap**
- **Found during:** Task 1 e Task 2
- **Issue:** A extração de novos estados/callbacks no `SessionProvider` introduziu warnings de `react-hooks/exhaustive-deps` no lint.
- **Fix:** Inclusão das dependências faltantes nos hooks afetados para manter o bootstrap sem closures stale.
- **Files modified:** `src/session/session-provider.tsx`
- **Verification:** `npm run lint`
- **Committed in:** `0267cba` e `cf84b85` (part of task commits)

---

**Total deviations:** 1 auto-fixed (1 bug)
**Impact on plan:** Correção necessária para manter os hooks consistentes após o novo fluxo de bootstrap. Sem expansão de escopo.

## Issues Encountered
- Validação manual em runtime nativo real (iPhone/Android) não foi executada neste ambiente de terminal; a evidência disponível nesta execução é o lint limpo e a eliminação das corridas no código.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- AUTH-03 fica coberto no código com bootstrap determinístico entre sessão, client HTTP e carga inicial de workspace.
- Ainda falta validação manual em dispositivo real para confirmar o cenário `login -> matar app -> reabrir` e o caminho `logout -> reabrir`.

---
*Phase: 01-acesso-e-workspaces*
*Completed: 2026-03-06*

## Self-Check: PASSED
- Found `.planning/phases/01-acesso-e-workspaces/01-08-SUMMARY.md`.
- Found commits `0267cba`, `cf84b85`, `32f5a02` in git history.
