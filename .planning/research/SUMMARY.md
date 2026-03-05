# Resumo Executivo de Pesquisa (Roadmap e Requisitos)

## Visão Geral
- Diretriz principal: evoluir o produto em modo brownfield, preservando `Expo + React Native` no app e `NestJS + Prisma + Supabase` no backend.
- Meta de produto: fechar o fluxo clínico fim a fim (`auth -> workspace -> pacientes -> casos -> sessões -> resultados`) com segurança multi-tenant como critério de entrada para produção.
- Decisão estrutural: evitar replatform/rewrite no ciclo atual; focar em execução incremental com contratos estáveis, observabilidade e testes de fronteira.

## Recomendações de Stack (2026)
- Manter `Node 22 LTS`, `NestJS 11`, `Prisma 6`, `Supabase Auth/Storage` e `Expo SDK 54` no curto prazo.
- Adotar `OpenAPI` como contrato canônico e gerar client tipado para o app (evitar tipos manuais duplicados).
- Padronizar frontend com `TanStack Query v5` (estado de servidor) e `React Hook Form + Zod` (validação).
- Centralizar autorização no backend com policy layer única (`workspace membership + role + resource scope`).
- Endurecer storage: bucket fixo, path determinístico por tenant/caso/sessão, TTL/MIME/extensão validados.
- Instrumentar operação com `Sentry` (app + API), logs estruturados e correlation id.

## Table Stakes para v1 (Obrigatório para competir)
- Fluxo mobile completo e operável: login, seleção de workspace, CRUD de pacientes/casos/sessões e visualização de resultados.
- RBAC efetivo por workspace (`admin`, `profissional`, `visualizador`) com testes de isolamento entre tenants.
- Gestão de pacientes com consentimento digital versionado e rastreável.
- Gestão de casos com responsável no nível do caso (não no paciente).
- Modelos fotográficos com ângulos obrigatórios/opcionais e ordenação persistida.
- Comparativos antes/depois com exportação (imagem/PDF) sob política de acesso.
- Segurança de storage via URLs assinadas mediadas pelo backend (sem upload privilegiado direto do cliente).
- Base mínima de qualidade: testes unitários/integrados + smoke/e2e do fluxo crítico.

## Diferenciais para v2+
- Captura guiada por ângulo com overlays para padronização de imagem em ambiente clínico.
- Repositório de modelos pré-prontos por procedimento com versionamento.
- Portfólio público com visibilidade granular por caso e gates de consentimento/publicação.
- Modo apresentação (consulta com paciente) com UX full-screen simplificada.
- Comparativo multimomento (até 4 momentos) com presets visuais.

## Riscos Principais e Mitigações
- Risco: autenticação sem autorização (IDOR multi-tenant).
- Mitigação: policy enforcement único no backend + testes de fronteira por recurso/ação.

- Risco: exposição indevida no storage por parâmetros controlados pelo cliente.
- Mitigação: remover bucket/path livres, impor convenção de namespace e validar TTL/MIME/extensão.

- Risco: retrabalho por contratos API instáveis.
- Mitigação: contract-first por módulo, versionamento de payload crítico e integração tela a tela com testes de contrato.

- Risco: domínio modelado maior que a superfície entregue (drift schema/API).
- Mitigação: checklist por entidade (`schema -> endpoint -> tela -> teste`) em toda fase.

- Risco: regressões por suíte e2e quebrada e cobertura sem foco.
- Mitigação: corrigir harness e2e agora e priorizar cenários de auth, autorização, storage e fluxo core.

- Risco: não conformidade LGPD tratada tarde.
- Mitigação: incluir no MVP consentimento versionado, retenção mínima, exportação por paciente e trilha de auditoria.

## Ordem de Implementação Sugerida
1. Fundamentos de segurança (pré-MVP)
- Implementar autorização central por workspace/role em `patients`, `cases`, `storage`.
- Hardening de storage (path policy, bucket fixo, validações e quotas).
- Corrigir e2e/smoke e bloquear merge sem verificação mínima.

2. Fechamento do core clínico (MVP)
- Expor APIs faltantes: `templates`, `sessions`, `session_photos`, `results`, `consents`.
- Adicionar paginação/filtros e índices para consultas quentes por tenant.
- Consolidar contratos OpenAPI e geração de client tipado.

3. Integração real do app (MVP)
- Substituir telas template pelo fluxo completo com dados reais.
- Integrar captura guiada e upload assinado.
- Entregar geração/visualização/export de resultados com tratamento de erro/offline.

4. Confiabilidade operacional (v1.1)
- Ativar observabilidade ponta a ponta (erros, latência, eventos de segurança).
- Criar alertas para falhas de autorização e abuso de signed URLs.
- Evoluir suíte automatizada com foco em regressão de fluxo crítico.

5. Diferenciação de produto (v2+)
- Portfólio público governado por consentimento/visibilidade.
- Experiências avançadas de captura e comparação multimomento.

## Itens Fora de Escopo no Ciclo Atual
- Reescrita de frontend/backend.
- Microserviços prematuros.
- EMR/EHR completo.
- IA de sugestão de ângulos no MVP.
- Integrações externas amplas antes da estabilização do core.
