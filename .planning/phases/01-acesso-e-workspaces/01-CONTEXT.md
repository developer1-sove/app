# Phase 1: Acesso e Workspaces - Context

**Gathered:** 2026-03-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Esta fase entrega o fluxo de entrada no app e contexto inicial de operação: cadastro/login, sessão persistente, criação e seleção de workspace, convite e aplicação básica de papéis (`admin`, `profissional`, `visualizador`) no escopo do workspace.

Não inclui novas capacidades fora da fase (ex.: pacientes, casos, sessões, resultados).

</domain>

<decisions>
## Implementation Decisions

### Entrada e Auth
- v1 inicia com autenticação por **e-mail e senha**.
- Cadastro exige **nome completo + e-mail + senha**.
- Erros de login/cadastro devem usar mensagem **amigável e direta** (sem detalhe técnico sensível).
- Quando houver confirmação de e-mail pendente, o app mostra **tela explícita de confirmação** com ação para reenviar e-mail.

### Sessão e Persistência
- Com sessão válida, o app entra **direto no último workspace usado**.
- Se a sessão expirar, o app redireciona para login com aviso claro ao usuário.
- Logout no v1 é no **dispositivo atual**.
- O app deve **salvar o último workspace** para reduzir fricção no retorno.

### Seleção de Workspace
- Usuário sem workspace deve cair em **fluxo de criação do primeiro workspace**.
- Usuário com múltiplos workspaces escolhe em **lista simples com busca**.
- Troca de workspace deve existir no **topo da Home**, visível no fluxo principal.
- Deve haver **indicador persistente do workspace ativo** nas telas principais.

### Claude's Discretion
- Estados visuais de loading/skeleton durante validação de sessão e carregamento de workspaces.
- Microcopy final das mensagens de erro e confirmação, preservando o tom amigável e direto.
- Detalhes de interação do seletor de workspace (animação, estilo do componente, fallback visual).

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `backend/src/auth/auth.controller.ts` e `backend/src/auth/auth.service.ts`: base pronta para `register` e `login` por e-mail/senha com Supabase.
- `backend/src/workspaces/workspaces.controller.ts` e `backend/src/workspaces/workspaces.service.ts`: listagem e criação inicial de workspace já implementadas.
- `app/_layout.tsx` e `app/(tabs)/_layout.tsx`: estrutura de navegação existente para encaixar fluxo de autenticação e área logada.

### Established Patterns
- Backend segue padrão `controller -> service` com DTOs e guard de auth (`SupabaseAuthGuard`).
- Frontend está em template Expo Router (tabs), sem fluxo de produto integrado ainda.
- Monorepo com TypeScript e separação clara entre app mobile (`app/`) e API (`backend/src/`).

### Integration Points
- Inserir fluxo de entrada antes das tabs atuais, preservando `expo-router` como roteador principal.
- Conectar telas de login/cadastro aos endpoints `/auth/register` e `/auth/login` já existentes.
- Após autenticar, integrar seleção/criação de workspace com endpoints `/workspaces` (`GET` e `POST`).

</code_context>

<specifics>
## Specific Ideas

- Prioridade de UX para retorno rápido ao trabalho: abrir no último workspace quando possível.
- Reforço constante de contexto ativo de workspace para reduzir operação no tenant errado.
- Fluxo explícito de confirmação de e-mail para evitar abandono pós-cadastro.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 01-acesso-e-workspaces*
*Context gathered: 2026-03-05*
