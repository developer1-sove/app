# Roadmap: Projeto Sem Nome (codinome: BeforeAfter Pro)

## Overview

O roadmap v1 entrega o fluxo clínico móvel de ponta a ponta com segurança multi-tenant tratada cedo: acesso e contexto de workspace, autorização forte, gestão clínica (pacientes, consentimentos, modelos, casos e sessões), captura de mídia com política segura, geração de resultados comparativos e, por fim, rede de qualidade para proteger evolução contínua.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Acesso e Workspaces** - Usuário entra no app, mantém sessão e opera no workspace correto.
- [ ] **Phase 2: Segurança Multi-tenant** - Isolamento por tenant, RBAC efetivo e auditoria mínima aplicados no backend.
- [ ] **Phase 3: Pacientes e Consentimento** - Cadastro, busca e consentimento digital do paciente ficam operáveis.
- [ ] **Phase 4: Modelos, Casos e Sessões** - Fluxo clínico estruturado por modelo fotográfico, caso e timeline de sessões.
- [ ] **Phase 5: Captura e Mídia Segura** - Captura guiada e upload/download de mídia com validações e URLs assinadas.
- [ ] **Phase 6: Resultados e Exportação** - Comparativos antes/depois em múltiplos layouts com export e compartilhamento seguro.
- [ ] **Phase 7: Qualidade e Fluxo Crítico** - Testes críticos de autorização e fluxo e2e garantem estabilidade de entrega.

## Phase Details

### Phase 1: Acesso e Workspaces
**Goal**: Usuário consegue autenticar, persistir sessão e operar no contexto de um ou mais workspaces.
**Depends on**: Nothing (first phase)
**Requirements**: AUTH-01, AUTH-02, AUTH-03, AUTH-04, WORK-01, WORK-02, WORK-03, WORK-04
**Success Criteria** (what must be TRUE):
  1. Usuário cria conta com e-mail/senha, faz login e recebe acesso válido ao app.
  2. Sessão permanece ativa entre reinícios do aplicativo até logout explícito.
  3. Usuário cria workspace, alterna entre workspaces onde é membro e vê dados no contexto selecionado.
  4. Admin consegue convidar membro por e-mail e papéis `admin`/`profissional`/`visualizador` afetam permissões visíveis no uso diário.
**Plans**: 01-01, 01-02, 01-03, 01-04, 01-05, 01-06, 01-07, 01-08

Plans:
- [x] 01-01: Stubs de validação (wave 0) e baseline da fase
- [x] 01-02: Cadastro/login e contrato único de sessão
- [x] 01-03: Criação/listagem e contexto ativo de workspace
- [x] 01-04: Convites com aceite e enforcement de papéis
- [x] 01-05: Persistência nativa de sessão e gate de hidratação
- [x] 01-06: Convites e membros na UI do app
- [x] 01-07: Enforcements de papéis na experiência diária da UI
- [x] 01-08: Bootstrap autenticado determinístico no cold start

### Phase 2: Segurança Multi-tenant
**Goal**: Recursos clínicos e storage ficam protegidos por tenant, papel e trilha mínima de auditoria.
**Depends on**: Phase 1
**Requirements**: SECU-01, SECU-02, SECU-03, SECU-04, QUAL-03
**Success Criteria** (what must be TRUE):
  1. Usuário autenticado só acessa pacientes/casos/sessões/resultados do workspace ao qual pertence.
  2. Tentativas com IDs válidos de outro tenant falham consistentemente sem vazamento de dados.
  3. Upload/download de mídia ocorre apenas via URLs assinadas emitidas pela API dentro da política de path por workspace/caso/sessão.
  4. Ações sensíveis e erros críticos de segurança ficam registrados com usuário, ação e timestamp para auditoria.
**Plans**: TBD

Plans:
- [ ] 02-01: TBD

### Phase 3: Pacientes e Consentimento
**Goal**: Gestão de pacientes fica completa no app com cadastro, edição, busca e consentimento digital rastreável.
**Depends on**: Phase 2
**Requirements**: PATI-01, PATI-02, PATI-03, PATI-04
**Success Criteria** (what must be TRUE):
  1. Usuário cadastra paciente com nome ou código anônimo e edita dados básicos sem responsável no nível de paciente.
  2. Usuário encontra pacientes por nome, código ou tag em consultas recorrentes.
  3. Consentimento digital pode ser registrado e visualizado vinculado ao paciente correto.
**Plans**: TBD

Plans:
- [ ] 03-01: TBD

### Phase 4: Modelos, Casos e Sessões
**Goal**: Fluxo clínico principal funciona com modelos fotográficos reutilizáveis, casos com responsável e sessões em timeline.
**Depends on**: Phase 3
**Requirements**: MODL-01, MODL-02, MODL-03, CASE-01, CASE-02, CASE-03, CASE-04, CASE-05
**Success Criteria** (what must be TRUE):
  1. Usuário cria e edita modelos com ângulos ordenados e obrigatórios/opcionais para reutilização em múltiplos casos.
  2. Usuário cria caso vinculando paciente, modelo e profissional responsável no nível do caso.
  3. Usuário registra múltiplas sessões por caso, visualiza timeline cronológica e consegue pré-agendar sessões futuras com lembrete.
  4. O sistema não oferece campo ou fluxo de anotações clínicas.
**Plans**: TBD

Plans:
- [ ] 04-01: TBD

### Phase 5: Captura e Mídia Segura
**Goal**: Captura por ângulo e ciclo de mídia ficam robustos do dispositivo ao armazenamento seguro.
**Depends on**: Phase 4
**Requirements**: MEDI-01, MEDI-02, MEDI-03
**Success Criteria** (what must be TRUE):
  1. Usuário captura foto por ângulo com guia visual de posicionamento durante a sessão.
  2. Fotos são enviadas e recuperadas com sucesso por URLs assinadas mediadas pela API.
  3. Arquivos inválidos por tipo ou tamanho são bloqueados antes de persistência.
**Plans**: TBD

Plans:
- [ ] 05-01: TBD

### Phase 6: Resultados e Exportação
**Goal**: Profissional gera, exporta e compartilha comparativos antes/depois sem expor conteúdo privado.
**Depends on**: Phase 5
**Requirements**: RESU-01, RESU-02, RESU-03, RESU-04
**Success Criteria** (what must be TRUE):
  1. Usuário seleciona sessões de referência e gera comparativos antes/depois.
  2. Comparativos ficam disponíveis em layout slider, lado a lado e grade.
  3. Usuário exporta resultados em imagem e PDF para uso profissional.
  4. Compartilhamento ocorre sem revelar paths ou credenciais de armazenamento privado.
**Plans**: TBD

Plans:
- [ ] 06-01: TBD

### Phase 7: Qualidade e Fluxo Crítico
**Goal**: Entrega do v1 fica protegida por testes automatizados focados nos riscos principais do produto.
**Depends on**: Phase 6
**Requirements**: QUAL-01, QUAL-02
**Success Criteria** (what must be TRUE):
  1. Regras críticas de autorização possuem testes unitários cobrindo cenários de permissão e negação.
  2. Fluxo mínimo `auth -> workspace -> paciente -> caso -> sessão -> resultado` roda em e2e sem intervenção manual.
  3. Equipe consegue detectar regressão crítica antes de liberar novas mudanças.
**Plans**: TBD

Plans:
- [ ] 07-01: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 2 -> 2.1 -> 2.2 -> 3 -> 3.1 -> 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Acesso e Workspaces | 8/8 | Complete | 2026-03-06 |
| 2. Segurança Multi-tenant | 0/1 | Not started | - |
| 3. Pacientes e Consentimento | 0/1 | Not started | - |
| 4. Modelos, Casos e Sessões | 0/1 | Not started | - |
| 5. Captura e Mídia Segura | 0/1 | Not started | - |
| 6. Resultados e Exportação | 0/1 | Not started | - |
| 7. Qualidade e Fluxo Crítico | 0/1 | Not started | - |
