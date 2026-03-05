# Pesquisa de Stack Recomendada (2025/2026) — BeforeAfter Pro

**Contexto:** brownfield com `Expo + React Native` no app e `NestJS + Prisma + Supabase` no backend.
**Data de referência:** março/2026.
**Objetivo desta recomendação:** evoluir com risco baixo, acelerar entrega do fluxo core (auth -> workspace -> pacientes -> casos -> sessões -> resultados) e fechar lacunas de segurança multi-tenant.

## Diretriz principal

A recomendação é **preservar a stack base existente** e investir em padronização de contrato, segurança por tenant, observabilidade e testes. Troca estrutural (ex.: migrar para Flutter/FastAPI ou reescrever backend) aumenta risco, prazo e custo sem benefício proporcional no estágio atual.

## Stack alvo recomendada

### 1) Runtime e plataforma

- **Node.js (backend): 22 LTS**
  - Recomendação: padronizar ambiente local/CI em Node 22 LTS.
  - Racional: LTS atual, melhor suporte de ecossistema para Nest/Prisma e menor risco operacional que versões Current.
  - Riscos: diferenças de runtime para máquinas antigas sem atualização.
  - O que evitar: rodar time misto em Node 20/22 sem padronização; usar Node Current em produção sem necessidade.
  - Confiança: **Alta**.

- **Expo SDK: manter 54 no curto prazo; planejar 55 na janela seguinte**
  - Recomendação: estabilizar features críticas no SDK 54 (já em uso) e subir para 55 somente após smoke tests em iOS/Android.
  - Racional: brownfield exige previsibilidade; upgrade de SDK deve ser controlado e não bloquear entrega de produto.
  - Riscos: adiar upgrade por tempo demais pode aumentar esforço acumulado.
  - O que evitar: upgrade de SDK junto com refatorações grandes de arquitetura do app.
  - Confiança: **Alta**.

- **React Native: trilhar versão suportada pelo Expo (atual: 0.81.x; alvo: 0.82.x quando compatível com SDK)**
  - Recomendação: seguir matriz oficial do Expo, sem “descolar” versão manual de RN.
  - Racional: evita incompatibilidades de build nativo e regressões difíceis.
  - Riscos: atraso para usar novidades puras do RN.
  - O que evitar: pin manual de RN fora da versão do SDK Expo.
  - Confiança: **Alta**.

### 2) Backend/API

- **NestJS 11.x + TypeScript 5.x (manter)**
  - Recomendação: manter Nest 11, reforçando arquitetura modular por domínio (workspaces, patients, cases, sessions, results).
  - Racional: base já pronta, DI madura, bom fit para API com regras de autorização por tenant.
  - Riscos: acúmulo de lógica em services sem fronteira clara.
  - O que evitar: controllers “gordos” e lógica de autorização espalhada sem padrão único.
  - Confiança: **Alta**.

- **Prisma 6.x (manter e padronizar migrações)**
  - Recomendação: consolidar fluxo com `prisma migrate` como fonte única de evolução de schema; evitar `db push` fora de dev local.
  - Racional: rastreabilidade e rollback/diagnóstico melhores em ambiente regulado por dados sensíveis.
  - Riscos: drift de schema se o time continuar misturando abordagens.
  - O que evitar: alterar produção via `db push`; migrations sem revisão.
  - Confiança: **Alta**.

- **Contratos de API: OpenAPI como contrato canônico + geração de client tipado para app**
  - Recomendação: publicar spec OpenAPI versionada e gerar client TypeScript consumido pelo app.
  - Racional: reduz bugs de integração frontend/backend e acelera evolução de endpoints.
  - Riscos: spec desatualizada se não entrar no pipeline CI.
  - O que evitar: DTO no backend e tipos “copiados na mão” no app.
  - Confiança: **Alta**.

### 3) Dados, auth e storage

- **Supabase Auth + JWT guard (manter), com RBAC por workspace no backend**
  - Recomendação: manter autenticação via Supabase, mas centralizar autorização multi-tenant em policy layer explícita no backend (membro ativo + role + workspace scope por recurso).
  - Racional: principal risco atual é autorização incompleta, não autenticação.
  - Riscos: vazamento entre tenants por checagens incompletas em endpoints novos.
  - O que evitar: confiar apenas em “user_id no token” sem validar vínculo com workspace.
  - Confiança: **Alta**.

- **PostgreSQL gerenciado no Supabase (manter; priorizar compatibilidade com PG16+)**
  - Recomendação: manter Postgres no Supabase, com índices compostos focados em `workspace_id` + chaves de acesso frequentes.
  - Racional: padrão de consulta do produto é fortemente multi-tenant por workspace.
  - Riscos: degradação de performance em listas/timeline sem índices corretos.
  - O que evitar: consultas sem filtro por workspace; paginação por offset em tabelas grandes sem estratégia.
  - Confiança: **Média-Alta**.

- **Supabase Storage (manter) com convenção rígida de path por tenant/caso/sessão**
  - Recomendação: padronizar chaves de objeto com namespace obrigatório (`workspace/{id}/patient/{id}/case/{id}/session/{id}/...`) e validar isso no backend.
  - Racional: facilita auditoria, limpeza, segurança e prevenção de colisão.
  - Riscos: dívida de objetos legados fora do padrão.
  - O que evitar: geração de path ad-hoc no cliente; upload direto sem validação de escopo.
  - Confiança: **Alta**.

### 4) Frontend aplicativo

- **Estado de servidor: TanStack Query v5**
  - Recomendação: adotar TanStack Query para cache, invalidação e sincronização de dados de API.
  - Racional: app terá muitas listas/detalhes dependentes de rede e invalidação entre telas.
  - Riscos: uso incorreto de chaves de query gerando cache inconsistente.
  - O que evitar: `useEffect + useState` para fetch em toda tela.
  - Confiança: **Alta**.

- **Formulários: React Hook Form + Zod**
  - Recomendação: padronizar formulários (paciente/caso/sessão/workspace) com RHF + resolver Zod compartilhando validações com contratos.
  - Racional: reduz inconsistência de validação e melhora manutenção.
  - Riscos: schemas duplicados se não houver convenção de compartilhamento.
  - O que evitar: validação espalhada por componente sem padrão.
  - Confiança: **Alta**.

- **Navegação e estrutura de telas: manter Expo Router**
  - Recomendação: manter roteamento por arquivo e organizar grupos por domínio de negócio (`(auth)`, `(workspace)`, `(patients)` etc.).
  - Racional: já está no projeto, reduz custo de curva e mantém compatibilidade com Expo.
  - Riscos: rotas sem convenção degradam navegabilidade do código.
  - O que evitar: mistura de padrões de navegação em paralelo.
  - Confiança: **Alta**.

### 5) Observabilidade e qualidade

- **Erros e tracing: Sentry (app + backend) e logs estruturados no backend (pino)**
  - Recomendação: instrumentar crash/error tracking no mobile e API; padronizar logs JSON com correlação de request.
  - Racional: sem telemetria, debugging de produção vira adivinhação.
  - Riscos: ruído alto se não houver filtro de eventos por ambiente.
  - O que evitar: log textual não estruturado e sem correlation id.
  - Confiança: **Média-Alta**.

- **Testes backend: Jest (unit) + Supertest (integração HTTP) + suíte de autorização por tenant**
  - Recomendação: priorizar testes de autorização e isolamento multi-tenant antes de expandir cobertura funcional ampla.
  - Racional: maior risco de negócio/regulatório está em acesso indevido a dados.
  - Riscos: falsa sensação de segurança com cobertura alta só de caminhos felizes.
  - O que evitar: medir qualidade apenas por % de cobertura global.
  - Confiança: **Alta**.

- **E2E app: Playwright para web-admin futuro e Detox/Maestro para fluxo mobile crítico**
  - Recomendação: adotar E2E mínimo para fluxo crítico (login -> workspace -> paciente -> caso -> sessão).
  - Racional: valida integração real e reduz regressão entre releases.
  - Riscos: custo de manutenção de E2E sem estratégia de estabilidade.
  - O que evitar: suite E2E gigante no início.
  - Confiança: **Média**.

### 6) DevEx, monorepo e entrega

- **Package manager: manter npm no curto prazo; avaliar migração para pnpm apenas com ganho claro**
  - Recomendação: não migrar gerenciador agora; primeiro estabilizar produto e pipeline.
  - Racional: migração de PM em brownfield desvia foco e pode quebrar CI/build sem impacto direto no usuário.
  - Riscos: perda de eficiência de install em escala do monorepo.
  - O que evitar: migração de PM durante fases críticas de entrega de features.
  - Confiança: **Média-Alta**.

- **CI/CD: GitHub Actions + EAS Build (mobile) + deploy backend com migrations auditáveis**
  - Recomendação: pipeline com gates obrigatórios (lint, typecheck, testes críticos, verificação de migration).
  - Racional: reduz regressão e cria trilha de mudanças reproduzível.
  - Riscos: pipeline lento se tentar “testar tudo sempre”.
  - O que evitar: deploy manual sem checklist e sem gate de segurança.
  - Confiança: **Média-Alta**.

## Sequência recomendada de adoção (prescritiva)

1. **Segurança primeiro (imediato):** policy layer de autorização por workspace/role, testes de isolamento multi-tenant e hardening de storage path.
2. **Contrato e integração (curto prazo):** OpenAPI versionada + client tipado no app + TanStack Query no frontend.
3. **Confiabilidade operacional (curto-médio):** Sentry app/backend + logs estruturados + correlation id.
4. **Produtividade sustentável (médio):** suíte E2E mínima de fluxo crítico e melhoria incremental de CI/CD.
5. **Upgrade técnico (janela controlada):** Expo SDK/RN para próxima versão estável, com smoke tests automatizados.

## Stack a evitar neste contexto (2026)

- Reescrita completa de frontend para Flutter neste momento.
- Troca de backend NestJS para outro framework sem dor comprovada.
- Introdução precoce de microserviços para domínio ainda em consolidação.
- Duplicar camada de ORM/query builder em paralelo ao Prisma.
- Dependência de validação/autorização majoritariamente no cliente.

## Decisão executiva

Para este produto brownfield, a melhor estratégia 2025/2026 é **evolução incremental sobre Expo + NestJS + Prisma + Supabase**, com foco técnico em **autorização multi-tenant, contratos tipados e observabilidade**. Isso entrega valor de negócio mais rápido e com menor risco do que mudanças estruturais de stack.
