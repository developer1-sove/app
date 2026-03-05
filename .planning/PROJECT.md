# Projeto Sem Nome (codinome: BeforeAfter Pro)

## O Que É

Aplicativo móvel multiplataforma (iOS e Android) para clínicas e profissionais de saúde/estética registrarem evolução de casos com consistência visual, usando modelos de ângulos, sessões e comparativos de resultado. O produto organiza o fluxo completo de workspace, pacientes, casos e mídia clínica em uma estrutura profissional e auditável. O nome final do produto ainda está em definição.

## Valor Central

Permitir que o profissional registre e apresente evolução visual de casos com padronização, segurança e velocidade, sem depender de fluxos improvisados (galeria/WhatsApp/pastas).

## Requisitos

### Validados

- ✓ API backend em NestJS com autenticação via Supabase Auth (registro/login) e proteção por JWT nos endpoints principais — existente
- ✓ Base de domínio em Prisma/PostgreSQL para workspaces, membros, pacientes, casos, sessões, resultados e consentimentos — existente
- ✓ Endpoints backend já implementados para fluxos de workspace/patient/case/storage (com dívida de autorização detalhada no codebase map) — existente
- ✓ Estrutura frontend Expo/React Native já inicializada com roteamento e componentes base — existente

### Ativos

- [ ] Fluxo completo de produto no app (auth → seleção de workspace → pacientes → casos → sessões → resultados)
- [ ] Gestão de workspaces com membros e permissões por papel (admin/profissional/visualizador)
- [ ] Gestão de modelos fotográficos por procedimento com ângulos obrigatórios/opcionais e ordenação
- [ ] Gestão de pacientes com cadastro, busca, histórico de casos e consentimento digital
- [ ] Gestão de casos e sessões com responsável definido no nível de caso (não no paciente)
- [ ] Captura guiada por ângulo e timeline de sessões
- [ ] Geração de comparativos antes/depois com layouts (slider, lado a lado, grade) e exportação
- [ ] Portfólio público com controle de visibilidade por caso
- [ ] Endurecimento de segurança multi-tenant (autorização por workspace + RBAC efetivo + políticas de storage)
- [ ] Correção e expansão de testes (unitários/e2e) para criar rede de segurança real

### Fora de Escopo

- Nome e branding finais do produto nesta fase — decisão ainda em aberto
- Prontuário eletrônico completo (EMR/EHR) nesta etapa inicial — foco é documentação visual de evolução
- IA de sugestão automática de ângulos no MVP — adiar até validar adoção do fluxo base
- Integrações externas amplas (ex.: calendário e ecossistemas clínicos) no MVP — entram após estabilização do core

## Contexto

Projeto brownfield em monorepo com frontend Expo e backend NestJS já iniciados. O backend possui parte importante dos módulos de domínio e integra Supabase (Auth/Storage/DB), mas o frontend ainda está em estado de template e não conectado aos fluxos de negócio. O plano funcional de produto está documentado em `docs/plano_primario_puro.md` e já foi ajustado com duas decisões de escopo: (1) responsável fica em Caso, não em Paciente; (2) não haverá anotações clínicas no sistema.

## Restrições

- **Stack existente**: Expo/React Native + NestJS + Prisma + Supabase — manter coerência com base já implementada e evitar retrabalho estrutural
- **Segurança**: Dados sensíveis de pacientes exigem isolamento multi-tenant, auditoria e controles de acesso fortes — requisito crítico para produção
- **Plataforma**: iOS e Android como foco inicial — experiência mobile deve ser prioridade de produto
- **Evolução incremental**: Brownfield com dívidas conhecidas (autorização, testes, integração frontend) — roadmap precisa reduzir risco cedo

## Decisões-Chave

| Decisão | Racional | Resultado |
|----------|-----------|---------|
| Tratar este trabalho como brownfield | Já existe código relevante e mapa de codebase disponível | ✓ Good |
| Responsável vinculado ao Caso, não ao Paciente | Atribuição pertence ao contexto do tratamento/caso e pode variar por caso | ✓ Good |
| Não incluir anotações clínicas | Escopo focado em registro visual e apresentação de evolução | ✓ Good |
| Nome do produto permanece em aberto | Evitar travar inicialização por decisão de branding | — Pending |

---
*Última atualização: 2026-03-05 após inicialização do projeto*
