# Pesquisa Arquitetural Brownfield — App Mobile + API + Storage + Auth

**Data:** 2026-03-04
**Escopo:** Evolução incremental do sistema existente (Expo/React Native + NestJS + Prisma/Postgres/Supabase).

## 1. Objetivo Arquitetural

Evoluir o produto para um fluxo clínico fim a fim seguro e operacional (auth -> workspace -> pacientes -> casos -> sessões -> resultados), preservando a base já construída e reduzindo risco de regressão em segurança multi-tenant.

## 2. Estado Atual Relevante (Resumo)

- Backend NestJS já possui módulos de `auth`, `workspaces`, `patients`, `cases` e `storage`, com validação básica e JWT guard.
- Modelo Prisma cobre domínio mais amplo (`templates`, `sessions`, `results`, `consents`) que ainda não está totalmente exposto pela API.
- Frontend Expo permanece em estado de template e não integra os fluxos reais.
- Risco crítico atual: autorização incompleta (JWT válido sem enforcement consistente de escopo de workspace/papel).

## 3. Limites de Componentes (Boundaries)

### 3.1 App Mobile (Expo)

**Responsabilidade:** experiência de produto e orquestração de jornada do usuário.

**Sub-limites sugeridos:**
- `auth-client`: login/logout, refresh/session handling, troca de workspace ativo.
- `api-client`: chamadas tipadas para API Nest, retry e tratamento padronizado de erro.
- `feature-modules`: `workspaces`, `templates`, `patients`, `cases`, `sessions`, `results`, `portfolio`.
- `capture`: câmera guiada por ângulo + upload por URL assinada.
- `state`: estado de sessão e cache de listas (query cache), sem regra de autorização embutida.

**Regra de fronteira:** app nunca decide permissão final; app apenas exibe capacidades devolvidas pela API.

### 3.2 API Backend (NestJS)

**Responsabilidade:** políticas de negócio, autorização multi-tenant, contratos HTTP, integração com storage/auth externos.

**Sub-limites sugeridos:**
- `transport`: controllers + DTOs + validation pipe.
- `identity`: extração e validação de identidade JWT (já existente).
- `authorization`: camada central única (`AuthorizationService`/policy guard) para workspace membership + RBAC.
- `domain-services`: serviços por módulo de negócio sem acesso direto ao request.
- `data-access`: Prisma como gateway único ao banco.
- `storage-orchestrator`: emissão de URL assinada com política rígida de bucket/path/TTL.
- `audit-log`: trilha de eventos de acesso/alteração sensível.

**Regra de fronteira:** toda leitura/escrita de recurso de tenant deve passar por checagem explícita de `workspace_id` + `role`.

### 3.3 Banco (Postgres via Prisma)

**Responsabilidade:** fonte de verdade de domínio clínico.

**Diretrizes:**
- Manter schema canônico no Prisma.
- Completar cobertura de API para entidades já modeladas antes de ampliar modelo.
- Adicionar índices para caminhos quentes (`workspaceId`, `patientId`, `caseId`, `sessionId`).

### 3.4 Auth (Supabase Auth)

**Responsabilidade:** identidade e emissão de token.

**Diretrizes:**
- API Nest continua validando JWT via JWKS.
- Claims de usuário são identidade bruta; autorização final ocorre internamente na API.
- Definir fallback operacional para indisponibilidade temporária de JWKS (runbook + health checks).

### 3.5 Storage (Supabase Storage)

**Responsabilidade:** armazenamento binário de fotos/resultados.

**Diretrizes:**
- Proibir bucket arbitrário vindo do cliente.
- `path` deve seguir convenção determinística por tenant:
  - `workspace/{workspaceId}/patients/{patientId}/cases/{caseId}/sessions/{sessionId}/{angleId}.jpg`
- TTL máximo de URL assinada padronizado por operação.
- Registrar auditoria de emissão e consumo lógico de URL assinada.

## 4. Fluxo de Dados Recomendado

### 4.1 Fluxo de Auth e Seleção de Workspace

1. App autentica com API (`/auth/login` ou `/auth/register`).
2. API integra com Supabase Auth e retorna sessão/token.
3. App consulta `GET /workspaces` para descobrir membresias.
4. Usuário escolhe workspace ativo; app envia `workspaceId` no contexto das chamadas.
5. API valida se usuário pertence ao workspace em todas as operações seguintes.

### 4.2 Fluxo Paciente -> Caso -> Sessão

1. App cria paciente em workspace ativo.
2. API valida membership + papel autorizado.
3. App cria caso vinculado a paciente + template + profissional responsável (no **caso**, não no paciente).
4. App cria sessão e recebe estrutura de ângulos esperados do template.
5. App captura fotos guiadas e faz upload via URL assinada emitida pela API.
6. API persiste metadados (`session_photos`) e mantém rastreabilidade por tenant.

### 4.3 Fluxo de Resultado e Portfólio

1. App solicita geração de comparativo (antes/depois ou grade).
2. API valida posse do caso e consistência das sessões/ângulos.
3. Serviço de resultado produz artefato e salva referência versionada.
4. Portfólio público expõe somente casos marcados como visíveis e anonimizados conforme política.

## 5. Padrões Arquiteturais a Adotar

## Standard Stack

- **Mobile:** Expo Router + React Query (cache/estado de servidor) + cliente HTTP tipado.
- **API:** NestJS modular + DTO/class-validator + Prisma.
- **Auth:** Supabase Auth com validação JWT no backend.
- **Storage:** Supabase Storage com signed URLs mediadas por política backend.
- **Testes:** unit + integração de módulo + e2e real com rotas `/api/v1/*`.

## Architecture Patterns

- **Policy Enforcement Point único:** guard/decorator de autorização por recurso/ação.
- **Service Layer limpa:** controller fino, regra no service/policy.
- **Tenant-scoped repositories:** toda query Prisma exige filtro de escopo.
- **Contract-first incremental:** DTOs e contratos estáveis antes da UI final.
- **Feature flags de rollout:** liberar módulos por etapas no app.

## Don't Hand-Roll

- Não criar auth própria fora de Supabase Auth.
- Não delegar regra de autorização para frontend.
- Não expor upload direto ao storage sem emissão/validação backend.
- Não implementar cache distribuído antes de resolver paginação, índices e autorização.

## Common Pitfalls

- Guard apenas de autenticação sem autorização de recurso (IDOR).
- Endpoints de listagem sem paginação/limite.
- Regras de storage sem convenção de path por tenant.
- Testes e2e de scaffold desconectados dos endpoints reais.

## 6. Ordem Sugerida de Implementação (Brownfield)

### Onda 1 — Segurança e Fundamentos (bloqueador de produção)

1. Introduzir camada central de autorização (workspace + RBAC) e aplicar em `patients`, `cases`, `storage`.
2. Endurecer storage: bucket fixo, path policy, validação de TTL/MIME/extensão.
3. Corrigir suíte e2e para stack atual e cobrir `/api/v1/health`, auth e fronteiras de autorização.
4. Adicionar rate limit mínimo em auth/storage e validação de CORS obrigatória para produção.

### Onda 2 — Fechamento do Core Clínico

1. Implementar APIs faltantes para `templates`, `sessions`, `session_photos`, `results`, `consents`.
2. Adicionar paginação/filtros nas listagens de pacientes/casos/sessões.
3. Criar trilha de auditoria para acesso/alteração de dados sensíveis.
4. Aplicar índices de banco alinhados aos filtros mais frequentes.

### Onda 3 — Integração do App Mobile

1. Substituir telas template por fluxo real: auth -> workspace -> pacientes -> casos.
2. Integrar captura guiada de sessão e upload assinado.
3. Integrar geração/visualização/export de resultados.
4. Implementar UX de erro/offline para fluxos críticos.

### Onda 4 — Escala e Operação

1. Observabilidade estruturada (logs de segurança, métricas de latência/erro por módulo).
2. Alertas para abuso de signed URLs e falhas de autorização.
3. Otimizações adicionais (cache seletivo somente após métricas reais).

## 7. Critérios de Conclusão Arquitetural por Etapa

- **Segurança:** nenhum endpoint de recurso sensível opera sem check de tenant + role.
- **Integridade:** toda foto de sessão mantém vínculo rastreável com workspace/paciente/caso/sessão.
- **Produto:** jornada principal disponível no app sem dependência de chamadas manuais à API.
- **Confiabilidade:** testes automatizados cobrindo auth, autorização, storage e fluxo principal de caso.

## 8. Riscos e Mitigações

- **Risco:** regressão ao aplicar autorização em massa.
  - **Mitigação:** rollout por módulo + testes de contrato + matriz de permissões.
- **Risco:** aumento de esforço por desalinhamento entre schema e API.
  - **Mitigação:** priorizar completar superfícies já modeladas antes de novas entidades.
- **Risco:** custos/abuso de storage.
  - **Mitigação:** quotas por usuário/workspace + auditoria + alertas.

## 9. Decisões Arquiteturais Consolidadas

- Projeto permanece **brownfield incremental**, sem replatform.
- Responsável clínico pertence ao **Caso**.
- Não incluir módulo de anotações clínicas neste ciclo.
- Segurança multi-tenant e trilha de auditoria são prioridade antes de expansão funcional.
