# Phase 01 Research: Acesso e Workspaces

## Escopo de Pesquisa
Fase 1 cobre apenas `AUTH-01..04` e `WORK-01..04`: cadastro/login, sessão persistente, logout, criação/seleção de workspace, convite por e-mail e aplicação de papéis por workspace.

## Estado Atual e Reuso Imediato
- Backend já possui base funcional de auth:
  - `POST /api/v1/auth/register` e `POST /api/v1/auth/login` em `backend/src/auth`.
  - Integração com Supabase Auth e persistência/upsert de `User` em Prisma.
- Backend já possui base funcional de workspace:
  - `GET /api/v1/workspaces` e `POST /api/v1/workspaces` em `backend/src/workspaces`.
  - Criação do workspace já vincula o criador como `ADMIN` em `workspace_members`.
- Guard de autenticação pronto (`SupabaseAuthGuard`) com validação JWT por JWKS.
- Frontend ainda está em template Expo, sem integração com API/auth/workspaces.

## Estratégia de Implementação por Requisito

### AUTH-01: Criar conta com e-mail e senha
- Reuso: `AuthController.register`, `AuthService.register`, `RegisterDto`.
- Ajustes recomendados:
  - Padronizar respostas de erro para mensagens amigáveis e não sensíveis.
  - Garantir payload explícito para cenário de confirmação de e-mail pendente (`requiresEmailConfirmation`).
- App:
  - Criar tela de cadastro com `fullName`, `email`, `password`.
  - Tratar dois caminhos: sessão imediata (auto-login) ou confirmação pendente.

### AUTH-02: Login com token válido
- Reuso: `AuthController.login`, `AuthService.login`, `LoginDto`.
- Ajustes recomendados:
  - Normalizar contrato de resposta (`accessToken`, `refreshToken`, `expiresIn`, `tokenType`, `user`).
  - Mensagem de erro única para credenciais inválidas.
- App:
  - Tela de login integrada ao endpoint.
  - Persistir token de acesso e refresh com armazenamento seguro local.

### AUTH-03: Sessão persistente entre reinícios
- Reuso: JWT validado por `SupabaseAuthGuard`; listagem de workspaces já protegida.
- Ajustes recomendados:
  - Adotar bootstrap de sessão no app: restaurar credenciais locais ao abrir.
  - Criar endpoint de perfil leve (ex.: `GET /api/v1/auth/me`) ou usar `GET /workspaces` como validação de sessão.
  - Definir política de expiração: em `401`, limpar sessão e redirecionar para login com aviso.
- App:
  - Provider de sessão global com estado `loading/authenticated/anonymous`.
  - Guard de rotas: auth stack vs app stack.

### AUTH-04: Logout explícito
- Reuso: infraestrutura de sessão no app (AUTH-03).
- Ajustes recomendados:
  - v1: logout local no dispositivo (remover tokens e último workspace ativo).
  - Opcional backend: endpoint de revoke/logout para evolução futura.
- App:
  - Ação de logout em tela de perfil/menu principal.
  - Após logout, resetar navegação para stack de autenticação.

### WORK-01: Criar workspace com nome e especialidade
- Reuso: `POST /workspaces`, `CreateWorkspaceDto`, `WorkspacesService.create`.
- Ajustes recomendados:
  - Validar `name` com mensagem de domínio (não só validação técnica).
  - Manter criação do membro inicial como `ADMIN` (já implementado).
- App:
  - Fluxo obrigatório para usuário sem workspace.
  - Persistir workspace recém-criado como workspace ativo.

### WORK-02: Alternar entre múltiplos workspaces
- Reuso: `GET /workspaces` retorna memberships com `workspace`.
- Ajustes recomendados:
  - Definir contexto de workspace ativo no app (`activeWorkspaceId`).
  - Persistir `lastWorkspaceId` localmente e restaurar no bootstrap.
  - Incluir seletor de workspace na Home (topo) com busca simples.
- Backend de suporte (mínimo):
  - Opcional endpoint para registrar último workspace no servidor para multi-dispositivo (pode ficar para fase futura se houver prazo curto).

### WORK-03: Convidar membro por e-mail
- Reuso: `SUPABASE_SERVICE_ROLE_KEY` já existe no backend e pode suportar fluxo de convite.
- Lacuna atual: não existe modelo/tabela de convites nem endpoint de convite.
- Implementação recomendada:
  - Criar `workspace_invitations` no Prisma com campos: `id`, `workspaceId`, `email`, `role`, `status`, `invitedByUserId`, `expiresAt`, `acceptedAt`, `createdAt`.
  - Endpoint `POST /api/v1/workspaces/:workspaceId/invitations` (somente `ADMIN`).
  - Ao convidar:
    - Se usuário já existe: criar membership direto (ou convite com aceite automático controlado).
    - Se não existe: registrar convite pendente e enviar convite por e-mail (Supabase Admin invite) com deep-link de aceite.
  - Endpoint de aceite (`POST /api/v1/workspaces/invitations/:token/accept`) validando e-mail autenticado e expiração.

### WORK-04: Aplicar papéis `admin`, `profissional`, `visualizador`
- Reuso: enum de papel já existe (`WorkspaceRole`), membership já guarda role.
- Lacuna atual: papel não é aplicado nas operações (somente autenticação).
- Implementação recomendada:
  - Criar `WorkspaceAccessService` reutilizável:
    - `assertMember(userId, workspaceId)`
    - `assertRole(userId, workspaceId, allowedRoles)`
  - Aplicar primeiro em endpoints de workspace (convites, listagens administrativas) e preparar reutilização para fases 2+.
  - Definir matriz mínima de permissões na fase 1:
    - `ADMIN`: convidar, alterar papéis.
    - `PROFESSIONAL`: operar dados clínicos (fases seguintes), sem gestão de membros.
    - `VIEWER`: leitura autorizada, sem mutações.

## Dependências Técnicas e Reuso
- Reuso direto de código existente:
  - `backend/src/auth/*`
  - `backend/src/workspaces/*`
  - `backend/src/common/auth/supabase-auth.guard.ts`
  - `backend/src/common/enums/role.enum.ts`
- Novas dependências de implementação (sem troca de stack):
  - Prisma migration para convites de workspace.
  - Módulo backend para convites/RBAC (`workspace-access` + `workspace-invitations`).
  - Camada de cliente HTTP no app (wrapper único com injeção de Bearer token).
  - Armazenamento seguro local para sessão e `lastWorkspaceId`.

## Riscos e Mitigação
- Convite por e-mail falhar por divergência entre e-mail convidado e conta autenticada.
  - Mitigação: aceite exige match de e-mail + token + expiração.
- Regressão de segurança por papéis definidos mas não aplicados.
  - Mitigação: centralizar autorização no `WorkspaceAccessService` e proibir checks ad-hoc.
- Sessão inconsistente (token expirado + estado local antigo).
  - Mitigação: interceptor HTTP para `401` com limpeza determinística e redirecionamento.
- Troca de workspace gerar ações no tenant errado.
  - Mitigação: indicador persistente do workspace ativo + validação de contexto antes de mutações.

## Sequência Recomendada
1. Implementar base de sessão no app (login/cadastro/logout + bootstrap persistente).
2. Integrar criação/listagem de workspaces no app e fluxo de primeiro acesso sem workspace.
3. Adicionar contexto de workspace ativo e alternância com persistência de `lastWorkspaceId`.
4. Implementar camada de autorização por papel (`WorkspaceAccessService`) e aplicar nos endpoints de workspace.
5. Implementar convites por e-mail (`workspace_invitations`, envio, aceite).
6. Fechar validação E2E do fluxo completo: `auth -> workspace create/select -> invite -> role enforcement`.

## Critérios de Validação Práticos
- AUTH-01
  - Cadastro válido cria usuário e retorna `requiresEmailConfirmation` corretamente conforme política do Supabase.
  - Cadastro inválido retorna erro amigável sem detalhe sensível.
- AUTH-02
  - Login válido retorna tokens e usuário.
  - Login inválido retorna erro consistente.
- AUTH-03
  - Reiniciar app mantém sessão quando token é válido.
  - Token expirado força retorno ao login com aviso.
- AUTH-04
  - Logout remove sessão local e exige novo login.
- WORK-01
  - Usuário sem workspace consegue criar primeiro workspace e vira `ADMIN`.
- WORK-02
  - Usuário com múltiplos workspaces alterna contexto e o app persiste último workspace.
- WORK-03
  - Convite cria registro rastreável e fluxo de aceite funcional.
  - Convite expirado/inválido é recusado com mensagem clara.
- WORK-04
  - Usuário sem papel adequado recebe `403` em ações administrativas.
  - `ADMIN` consegue convidar e gerir membros; demais papéis respeitam limites.

## Validation Architecture
- Unitário (backend):
  - `AuthService` (register/login: sucesso/falha/pendência de confirmação).
  - `WorkspaceAccessService` (member check + role check).
  - `WorkspaceInvitationsService` (criação, expiração, aceite, conflito).
- Integração (backend + banco):
  - `POST /auth/register`, `POST /auth/login`.
  - `GET/POST /workspaces`.
  - `POST /workspaces/:id/invitations`, `POST /workspaces/invitations/:token/accept`.
  - Verificações de `401/403` por role e pertencimento.
- E2E (app + API):
  - Fluxo novo usuário: cadastro -> confirmação (quando aplicável) -> login -> criar workspace -> entrar na Home.
  - Fluxo retorno: fechar/reabrir app -> sessão restaurada -> último workspace ativo carregado.
  - Fluxo colaboração: admin convida -> convidado aceita -> alterna workspace -> restrições de papel aplicadas.
- Gate de aceite da fase:
  - Todos os requisitos `AUTH-01..04` e `WORK-01..04` demonstrados em cenário manual guiado.
  - Evidências mínimas: respostas HTTP chave, prints/telas dos fluxos críticos e resultados de testes automatizados.
