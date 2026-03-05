# Requisitos: Projeto Sem Nome (codinome: BeforeAfter Pro)

**Definido em:** 2026-03-05
**Valor Central:** Permitir registro e apresentação de evolução visual com padronização, segurança e velocidade.

## Requisitos v1

### Autenticação e Sessão

- [ ] **AUTH-01**: Usuário pode criar conta com e-mail e senha
- [ ] **AUTH-02**: Usuário pode fazer login e receber token de acesso válido
- [ ] **AUTH-03**: Usuário autenticado mantém sessão ativa entre reinícios do app
- [ ] **AUTH-04**: Usuário pode encerrar sessão com logout explícito

### Workspace e Membros

- [ ] **WORK-01**: Usuário pode criar workspace com nome e especialidade
- [ ] **WORK-02**: Usuário pode alternar entre múltiplos workspaces aos quais pertence
- [ ] **WORK-03**: Admin pode convidar membro para o workspace por e-mail
- [ ] **WORK-04**: Sistema aplica papéis `admin`, `profissional` e `visualizador` no escopo do workspace

### Segurança e Autorização

- [ ] **SECU-01**: Acesso a pacientes/casos/sessões/resultados é restrito por pertencimento ao workspace
- [ ] **SECU-02**: Sistema impede acesso entre tenants mesmo com IDs válidos de outro workspace
- [ ] **SECU-03**: URLs assinadas de storage são emitidas com política de path por workspace/caso/sessão
- [ ] **SECU-04**: Operações sensíveis geram trilha mínima de auditoria com usuário, ação e timestamp

### Modelos Fotográficos

- [ ] **MODL-01**: Usuário pode criar modelo com nome e descrição
- [ ] **MODL-02**: Usuário pode definir ângulos do modelo com ordem e obrigatoriedade
- [ ] **MODL-03**: Usuário pode editar e reutilizar modelos em múltiplos casos

### Pacientes

- [ ] **PATI-01**: Usuário pode cadastrar paciente com nome ou código anônimo
- [ ] **PATI-02**: Usuário pode editar dados básicos do paciente (sem responsável no nível do paciente)
- [ ] **PATI-03**: Usuário pode buscar pacientes por nome, código ou tag
- [ ] **PATI-04**: Usuário pode registrar e visualizar consentimento digital vinculado ao paciente

### Casos e Sessões

- [ ] **CASE-01**: Usuário pode criar caso vinculando paciente, modelo e profissional responsável
- [ ] **CASE-02**: Usuário pode registrar múltiplas sessões com data, rótulo e fotos por ângulo
- [ ] **CASE-03**: Usuário pode visualizar timeline cronológica de sessões por caso
- [ ] **CASE-04**: Usuário pode pré-agendar sessões futuras com lembrete
- [ ] **CASE-05**: Sistema não possui funcionalidade de anotações clínicas

### Captura e Mídia

- [ ] **MEDI-01**: Usuário pode capturar foto por ângulo com guia visual de posicionamento
- [ ] **MEDI-02**: Usuário pode enviar e recuperar fotos por URLs assinadas mediadas pela API
- [ ] **MEDI-03**: Sistema valida tipo/limite de arquivo de mídia antes de persistir

### Resultados e Exportação

- [ ] **RESU-01**: Usuário pode selecionar sessões antes/depois para gerar comparativo
- [ ] **RESU-02**: Usuário pode gerar comparativo em layout slider, lado a lado e grade
- [ ] **RESU-03**: Usuário pode exportar resultado como imagem e PDF
- [ ] **RESU-04**: Usuário pode compartilhar resultado sem expor armazenamento privado

### Qualidade Operacional

- [ ] **QUAL-01**: Backend possui testes unitários para regras críticas de autorização
- [ ] **QUAL-02**: Backend possui testes e2e para fluxo mínimo (`auth -> workspace -> paciente -> caso -> sessão -> resultado`)
- [ ] **QUAL-03**: Sistema registra erros e eventos críticos de segurança com observabilidade mínima

## Requisitos v2

### Produto

- **PROD-01**: Portfólio público com controle avançado de visibilidade por caso
- **PROD-02**: Comparativo multimomento (até 4 momentos)
- **PROD-03**: Modelos pré-prontos por procedimento com versionamento
- **PROD-04**: Modo apresentação full-screen para consulta com paciente

### Plataforma e Integrações

- **PLAT-01**: Integração com calendário para sessões
- **PLAT-02**: Integração com sistemas de prontuário eletrônico
- **PLAT-03**: Recursos assistidos por IA para sugestão de ângulos

## Fora de Escopo

| Funcionalidade | Motivo |
|---------|--------|
| Definição de nome e branding final do produto | Decisão estratégica ainda em aberto |
| Prontuário clínico completo no MVP | Escopo inicial focado em documentação visual de evolução |
| Reescrita total da stack existente | Estratégia brownfield incremental reduz risco e prazo |
| Microserviços no ciclo inicial | Complexidade prematura para estágio atual |

## Rastreabilidade

| Requisito | Fase | Status |
|-------------|-------|--------|
| AUTH-01 | A definir | Pending |
| AUTH-02 | A definir | Pending |
| AUTH-03 | A definir | Pending |
| AUTH-04 | A definir | Pending |
| WORK-01 | A definir | Pending |
| WORK-02 | A definir | Pending |
| WORK-03 | A definir | Pending |
| WORK-04 | A definir | Pending |
| SECU-01 | A definir | Pending |
| SECU-02 | A definir | Pending |
| SECU-03 | A definir | Pending |
| SECU-04 | A definir | Pending |
| MODL-01 | A definir | Pending |
| MODL-02 | A definir | Pending |
| MODL-03 | A definir | Pending |
| PATI-01 | A definir | Pending |
| PATI-02 | A definir | Pending |
| PATI-03 | A definir | Pending |
| PATI-04 | A definir | Pending |
| CASE-01 | A definir | Pending |
| CASE-02 | A definir | Pending |
| CASE-03 | A definir | Pending |
| CASE-04 | A definir | Pending |
| CASE-05 | A definir | Pending |
| MEDI-01 | A definir | Pending |
| MEDI-02 | A definir | Pending |
| MEDI-03 | A definir | Pending |
| RESU-01 | A definir | Pending |
| RESU-02 | A definir | Pending |
| RESU-03 | A definir | Pending |
| RESU-04 | A definir | Pending |
| QUAL-01 | A definir | Pending |
| QUAL-02 | A definir | Pending |
| QUAL-03 | A definir | Pending |

**Cobertura:**
- Requisitos v1: 34 total
- Mapeados para fases: 0
- Não mapeados: 34 ⚠️

---
*Requisitos definidos: 2026-03-05*
*Última atualização: 2026-03-05 após definição inicial*
