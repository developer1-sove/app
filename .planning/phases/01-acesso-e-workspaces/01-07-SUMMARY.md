---
phase: 01-acesso-e-workspaces
plan: "07"
subsystem: ui
tags: [workspace, roles, permissions, react-native, nestjs]
requires:
  - phase: 01-acesso-e-workspaces/01-06
    provides: fluxo de convite/aceite e contexto de memberships no app
provides:
  - Matriz única de capacidades por papel no app
  - Guards visuais para ações administrativas por role
  - Fallback de UI consistente para respostas 403 com refresh de permissões
affects: [workspaces, convites, autorização, experiência-mobile]
tech-stack:
  added: []
  patterns: [ability-matrix, ui-guard-by-role, backend-403-error-codes]
key-files:
  created: [src/workspace/role-abilities.ts]
  modified:
    [
      src/workspace/workspace-provider.tsx,
      app/(tabs)/workspace-members.tsx,
      app/(tabs)/index.tsx,
      src/api/workspace-api.ts,
      backend/src/workspaces/workspace-access.service.ts,
      backend/src/workspaces/workspaces.controller.ts,
    ]
key-decisions:
  - "Fonte única de permissões no app via resolveWorkspaceAbilities(role), sem regras duplicadas por tela."
  - "Troca de workspace revalida memberships imediatamente para evitar affordance stale."
  - "403 de workspace passou a ter code estável (WORKSPACE_ACCESS_DENIED/WORKSPACE_ADMIN_REQUIRED) para fallback determinístico na UI."
patterns-established:
  - "UI consulta capabilities do provider antes de renderizar ações administrativas."
  - "Ao detectar 403 de acesso de workspace, app força refresh do contexto e substitui ação por mensagem contextual."
requirements-completed: [WORK-04]
duration: 2min
completed: 2026-03-05
---

# Phase 1 Plan 07: Permissões Visíveis por Papel Summary

**Matriz de capacidades por papel integrada ao provider com guards visuais no app e contrato 403 estável entre frontend e backend para WORK-04.**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-05T06:53:14-03:00
- **Completed:** 2026-03-05T09:55:38Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments
- Capacidades de `admin`, `profissional` e `visualizador` foram centralizadas em `src/workspace/role-abilities.ts`.
- UI da Home e da tela de membros passou a renderizar/ocultar ações administrativas com base nas capacidades do workspace ativo.
- Fluxo de troca de workspace revalida memberships e fallback de `403` atualiza permissões visíveis sem manter cache incorreto de affordances.

## Task Commits

Each task was committed atomically:

1. **Task 1: Matriz de capacidades por papel no app** - `e38fc07` (feat)
2. **Task 2: Aplicar guards visuais nas ações administrativas** - `323b568` (feat)
3. **Task 3: Coerência front/back em mudanças de papel e troca de workspace** - `2ae7ad9` (fix)

**Plan metadata:** pending

## Files Created/Modified
- `src/workspace/role-abilities.ts` - matriz de abilities por role e helpers de descrição.
- `src/workspace/workspace-provider.tsx` - exposição global de role/abilities, refresh preferencial e fallback para acesso negado.
- `app/(tabs)/workspace-members.tsx` - guards de convite/listagem administrativa e tratamento consistente de `403`.
- `app/(tabs)/index.tsx` - affordances condicionais por papel e mensagem contextual ao acessar área restrita.
- `src/api/workspace-api.ts` - helper para reconhecer `403` de acesso de workspace por `status/code`.
- `backend/src/workspaces/workspace-access.service.ts` - códigos estáveis para `ForbiddenException` de membership/admin.
- `backend/src/workspaces/workspaces.controller.ts` - handlers de convite/listagem/aceite com retorno assíncrono explícito.

## Decisions Made
- Capabilities do app foram modeladas como contrato único (`workspaceAbilities`) para remover lógica de autorização espalhada.
- Revalidação após `setActiveWorkspaceId` foi tratada no provider para manter sincronismo de permissões na navegação multi-workspace.
- A UI só usa fallback de `403` quando o erro pertence ao domínio de acesso de workspace, preservando os outros erros de convite.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Dependência faltante em hook da tela de membros**
- **Found during:** Task 3
- **Issue:** `useCallback` em `workspace-members.tsx` sem `handleWorkspaceAccessDenied` na lista de dependências gerava warning de lint.
- **Fix:** Inclusão explícita da dependência no array do hook.
- **Files modified:** `app/(tabs)/workspace-members.tsx`
- **Verification:** `npm run lint`
- **Committed in:** `2ae7ad9` (part of task commit)

---

**Total deviations:** 1 auto-fixed (1 bug)
**Impact on plan:** Correção necessária para manter consistência de hooks e pipeline limpo; sem mudança de escopo.

## Issues Encountered
- `requirements mark-complete WORK-04` retornou `not_found`, mas o requisito já estava marcado como completo em `.planning/REQUIREMENTS.md`.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- WORK-04 está fechado com coerência entre affordance visual e autorização real.
- Fase está pronta para avanço sem blockers técnicos pendentes neste plano.

---
*Phase: 01-acesso-e-workspaces*
*Completed: 2026-03-05*

## Self-Check: PASSED
- Found `.planning/phases/01-acesso-e-workspaces/01-07-SUMMARY.md`.
- Found commits `e38fc07`, `323b568`, `2ae7ad9` in git history.
