# Armadilhas Críticas para Evolução Brownfield

## 1) Tratar autenticação como se fosse autorização
- **Sinais de alerta:** rotas aceitando qualquer JWT válido sem validar vínculo com `workspaceId`; acesso cruzado entre tenants quando IDs são conhecidos; novos endpoints repetindo checks ad-hoc.
- **Prevenção:** implementar autorização centralizada por workspace + RBAC (admin/profissional/visualizador) em todos os fluxos de leitura/escrita; criar testes de fronteira entre tenants antes de abrir novas features.
- **Fase sugerida para endereçar:** **Pré-MVP (fundação de segurança)**.

## 2) Expor storage privilegiado por entrada controlada pelo cliente
- **Sinais de alerta:** endpoint de URL assinada aceitando `bucket`, `path` e TTL sem validação forte; uso de `SUPABASE_SERVICE_ROLE_KEY` sem política de escopo por workspace.
- **Prevenção:** remover `bucket` vindo do cliente; impor prefixos de path por workspace/caso; validar TTL/MIME/extensão via DTO; aplicar quotas e trilha de auditoria de emissão.
- **Fase sugerida para endereçar:** **Pré-MVP (fundação de segurança)**.

## 3) Construir UX completa antes de estabilizar contratos de API
- **Sinais de alerta:** frontend avançando em telas enquanto endpoints ainda mudam sem versionamento; retrabalho frequente de integração; mocks divergentes do backend real.
- **Prevenção:** definir contratos mínimos por módulo (auth/workspace/paciente/caso/sessão/resultado); congelar payloads críticos por milestone; integrar tela por tela com testes de contrato.
- **Fase sugerida para endereçar:** **MVP (Mês 1-3), início do ciclo**.

## 4) Deixar o domínio “maior que a entrega” por tempo demais
- **Sinais de alerta:** schema Prisma com entidades não suportadas pela API; campos existentes sem fluxo operacional; migrações acumulando incerteza de uso.
- **Prevenção:** alinhar schema e superfície de API a cada fase (implementar ou podar); manter checklist de “entidade modelada x endpoint x tela x teste”.
- **Fase sugerida para endereçar:** **MVP (Mês 1-3), paralelo à entrega funcional**.

## 5) Seguir sem rede de segurança de testes (falso progresso)
- **Sinais de alerta:** suíte e2e quebrada por incompatibilidade ESM/Jest; teste de scaffold desatualizado (`Hello World`) ainda presente; regressões detectadas só manualmente.
- **Prevenção:** corrigir harness e2e imediatamente; substituir testes de scaffold por cenários reais (`/api/v1/health`, auth, workspaces, pacientes, casos, storage); bloquear merge sem smoke mínimo.
- **Fase sugerida para endereçar:** **Pré-MVP (qualidade mínima)**.

## 6) Ignorar escalabilidade inicial de listagens e relacionamentos
- **Sinais de alerta:** `findMany` sem paginação; includes pesados por padrão; ausência de índices em FKs quentes (`workspaceId`, `patientId`, `caseId`).
- **Prevenção:** adotar paginação cursor/limit em endpoints de lista; limitar includes por flags explícitas; criar índices para filtros críticos antes de crescimento de base.
- **Fase sugerida para endereçar:** **MVP (Mês 1-3), antes de onboarding amplo**.

## 7) Implementar portfólio público sem governança de consentimento e visibilidade
- **Sinais de alerta:** prioridade de “link público” antes de controles de consentimento e status de publicação por caso; ausência de logs de acesso e trilha de decisão.
- **Prevenção:** tornar consentimento e políticas de visibilidade pré-condição para publicação; exigir marcação explícita por caso/sessão; registrar auditoria de publicação e revogação.
- **Fase sugerida para endereçar:** **v1.1 (Mês 4-5), com gate de compliance**.

## 8) Reintroduzir decisões já fechadas de escopo
- **Sinais de alerta:** retorno de “profissional responsável no paciente” (em vez de caso); volta de “anotações clínicas” no core; backlog recebendo features fora do foco de evolução visual.
- **Prevenção:** tratar `PROJECT.md` como fonte de verdade de escopo; adicionar revisão de escopo em PRD/PR; rejeitar itens que violem decisões-chave sem RFC formal.
- **Fase sugerida para endereçar:** **Contínua (começando no MVP)**.

## 9) Adiar requisitos de LGPD para o final
- **Sinais de alerta:** consentimento, retenção, exportação de dados e auditoria sendo tratados como “fase posterior”; ausência de estratégia de anonimização operacional.
- **Prevenção:** definir trilha mínima de conformidade já no MVP (consentimento versionado, retenção configurável, exportação por paciente, logs sensíveis); validar fluxo com cenário de revogação.
- **Fase sugerida para endereçar:** **MVP (Mês 1-3) com expansão em v1.1**.

## 10) Aceitar deriva entre documentação e implementação
- **Sinais de alerta:** plano funcional descrevendo comportamento que contradiz decisões recentes; times discutindo “qual documento vale”; tickets surgindo de interpretação divergente.
- **Prevenção:** instituir rotina de atualização documental por fase (Projeto, Concerns, Plano funcional e decisões); registrar mudanças com data e impacto técnico.
- **Fase sugerida para endereçar:** **Contínua (check de encerramento de cada fase)**.
