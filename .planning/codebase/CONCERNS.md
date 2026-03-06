# Preocupações do Codebase

**Data da Análise:** 2026-03-04

## Dívida Técnica

**O modelo de autorização é apenas de autenticação (sem RBAC/aplicação de propriedade):**
- Problema: Rotas protegidas exigem apenas um JWT válido, mas a autorização de negócio não é aplicada por workspace/paciente/caso.
- Files: `backend/src/patients/patients.controller.ts`, `backend/src/patients/patients.service.ts`, `backend/src/cases/cases.controller.ts`, `backend/src/cases/cases.service.ts`, `backend/src/storage/storage.controller.ts`
- Por quê: A base do backend priorizou a disponibilidade dos endpoints antes da camada de políticas.
- Impacto: O acesso a dados entre tenants é possível quando IDs são conhecidos; recursos futuros vão duplicar verificações ad-hoc se não houver centralização.
- Abordagem de correção: Introduzir serviço/políticas de autorização (associação ao workspace + verificações de papel) e aplicar em todo caminho de leitura/escrita.

**O modelo de domínio é mais amplo do que a superfície de API implementada:**
- Problema: O Prisma inclui `photo_templates`, `template_angles`, `sessions`, `session_photos`, `results` e `consents`, mas faltam módulos/endpoints.
- Files: `backend/prisma/schema.prisma`, `backend/src/app.module.ts`
- Por quê: A modelagem schema-first foi feita antes da entrega completa dos módulos.
- Impacto: Fluxos parciais e ramificações mortas do schema aumentam o risco de manutenção e migração.
- Abordagem de correção: Implementar os módulos faltantes ou reduzir o schema às capacidades atualmente suportadas.

**O frontend continua como template inicial e não está integrado às APIs do backend:**
- Problema: As telas do app são conteúdo inicial do Expo e não consomem os fluxos de API/auth/storage.
- Files: `app/(tabs)/index.tsx`, `app/(tabs)/explore.tsx`, `app/modal.tsx`
- Por quê: A trilha de backend avançou antes da integração da UI de produto.
- Impacto: O comportamento end-to-end não pode ser validado a partir do app entregue; a dívida de integração cresce.
- Abordagem de correção: Substituir rotas iniciais por fluxos de auth/workspace/patient/case e conectar client de API + tratamento de token.

## Bugs Conhecidos

**A suíte de testes e2e do backend falha antes de executar qualquer teste:**
- Sintomas: `npm --prefix backend run test:e2e` falha com `SyntaxError: Unexpected token 'export'` vindo de `jose`.
- Gatilho: Executar `npm --prefix backend run test:e2e`.
- Files: `backend/test/jest-e2e.json`, `backend/src/common/auth/supabase-auth.guard.ts`
- Contorno: Nenhum commitado.
- Causa raiz: A configuração atual de transform no Jest e2e não lida com o caminho de carregamento de dependência ESM usado por `jose`.

**Asserções de teste e2e miram comportamento de rota padrão/removida do Nest:**
- Sintomas: O teste espera `GET /` => `Hello World!`, mas o app usa rotas com prefixo e endpoint de health.
- Gatilho: Executar o teste incluído em `backend/test/app.e2e-spec.ts`.
- Files: `backend/test/app.e2e-spec.ts`, `backend/src/main.ts`, `backend/src/health/health.controller.ts`
- Contorno: Testes manuais de API via `/api/v1/health` e endpoints de feature.
- Causa raiz: O teste de scaffold não foi atualizado após modularização e configuração de prefixo global.

**Endpoint de URL de leitura assinada aceita entrada de TTL sem sanitização:**
- Sintomas: `expiresInSeconds` não numérico ou negativo é passado para a chamada de serviço e pode causar falhas inconsistentes.
- Gatilho: `GET /api/v1/storage/signed-read-url?path=...&expiresInSeconds=abc`.
- Files: `backend/src/storage/storage.controller.ts`, `backend/src/storage/storage.service.ts`
- Contorno: O client deve fornecer um inteiro positivo válido.
- Causa raiz: Query params não são validados por DTO e o parsing numérico é permissivo (`Number(...)`).

## Considerações de Segurança

**Risco de IDOR em queries/mutações de paciente e caso:**
- Risco: Usuários autenticados podem consultar/criar recursos para valores arbitrários de `workspaceId`/`patientId`.
- Files: `backend/src/patients/patients.controller.ts`, `backend/src/patients/patients.service.ts`, `backend/src/cases/cases.controller.ts`, `backend/src/cases/cases.service.ts`
- Mitigação atual: Apenas verificação de JWT (`SupabaseAuthGuard`), sem verificação de propriedade na camada de serviço.
- Recomendações: Aplicar verificações de associação ao workspace e papel em toda leitura/escrita de paciente/caso.

**Caminho de escalonamento de privilégio em storage por meio de client com service role:**
- Risco: Qualquer usuário autenticado pode solicitar URLs assinadas de upload/leitura para bucket/path arbitrários, enquanto o backend usa `SUPABASE_SERVICE_ROLE_KEY`.
- Files: `backend/src/storage/storage.controller.ts`, `backend/src/storage/storage.service.ts`
- Mitigação atual: Endpoint exige token de usuário válido.
- Recomendações: Remover `bucket` controlado pelo usuário, impor prefixo de path por workspace/usuário, validar MIME/extensão e auditar emissão de URL.

**Fallback permissivo de CORS pode expor a API amplamente se o env estiver mal configurado:**
- Risco: Se `CORS_ORIGIN` estiver ausente, a API permite origens `*`.
- File: `backend/src/main.ts`
- Mitigação atual: Campo de env opcional existe.
- Recomendações: Tornar `CORS_ORIGIN` obrigatório em produção e falhar na inicialização quando ausente.

**Sem rate limiting ou controles de abuso nos endpoints de auth/storage:**
- Risco: Tentativas de login por força bruta e abuso de URL assinada.
- Files: `backend/src/auth/auth.controller.ts`, `backend/src/storage/storage.controller.ts`, `backend/src/main.ts`
- Mitigação atual: Nenhuma no código.
- Recomendações: Adicionar throttling (`@nestjs/throttler`), cotas por IP/usuário e logging de segurança estruturado.

## Gargalos de Performance

**Endpoints de listagem não têm paginação e podem degradar linearmente com o tamanho do tenant:**
- Problema: Chamadas `findMany` retornam conjuntos completos; casos também incluem sessions de forma eager.
- Files: `backend/src/patients/patients.service.ts`, `backend/src/cases/cases.service.ts`
- Medição: Não há instrumentação no repo; a cardinalidade de query atualmente não é limitada pelo contrato da API.
- Causa: Sem parâmetros de cursor/página ou limites máximos em controller/service.
- Caminho de melhoria: Adicionar paginação + filtros + limites máximos; mover relações pesadas para trás de flags explícitas de include.

**O schema não possui índices explícitos para caminhos comuns de filtro por foreign key:**
- Problema: Filtros frequentes em `workspaceId`, `patientId`, `caseId` etc. podem ficar lentos em escala.
- Files: `backend/prisma/init_schema.sql`, `backend/prisma/schema.prisma`
- Medição: O SQL inicial cria apenas índices únicos (sem índices explícitos de FK/pesquisa).
- Causa: Migração inicial mínima focada em constraints, não em otimização de query.
- Caminho de melhoria: Adicionar índices para predicados de alta frequência (`patients.workspaceId`, `cases.patientId`, `sessions.caseId` etc.).

**Não há camada de cache para leituras repetidas de associação/dados:**
- Problema: Todo fluxo de dados protegido executa consultas diretas ao DB.
- Files: `backend/src/workspaces/workspaces.service.ts`, `backend/src/patients/patients.service.ts`, `backend/src/cases/cases.service.ts`
- Medição: Não existe abstração de cache nos módulos de backend.
- Causa: Arquitetura em estágio inicial sem otimização de leitura.
- Caminho de melhoria: Introduzir cache seletivo para verificações de associação e endpoints de leitura quentes após adicionar limites de autorização.

## Áreas Frágeis

**A lógica de autorização é dispersa e implícita:**
- Por que é frágil: Regras de negócio estão ausentes em controllers/services, então contribuidores futuros podem adicionar endpoints com proteção inconsistente.
- Falhas comuns: Novos endpoints protegidos apenas por auth guard, sem verificações com escopo de tenant.
- Modificação segura: Criar primeiro um guard/service de autorização compartilhado e então refatorar os módulos existentes para consumi-lo de forma consistente.
- Cobertura de teste: Não há suíte de integração de autorização; a configuração atual de teste e2e está falhando.

**A geração de URL de storage confia na entrada do chamador:**
- Por que é frágil: `bucket` e `path` são controlados pelo chamador e passados diretamente para o client privilegiado de storage.
- Falhas comuns: Escopo incorreto de path, exposição não intencional de arquivos entre workspaces, 400s opacos em entrada malformada.
- Modificação segura: Introduzir validação DTO para parâmetros de URL de leitura e aplicação centralizada de política de path.
- Cobertura de teste: Não há testes para cenários de mau uso/abuso de storage.

**O runtime de auth depende de JWKS externo e correção do env sem controles de resiliência:**
- Por que é frágil: O caminho de verificação de token depende de JWKS do Supabase acessível e correção estrita do env.
- Files: `backend/src/common/auth/supabase-auth.guard.ts`, `backend/src/config/env.validation.ts`
- Falhas comuns: Indisponibilidade de auth durante problemas transitórios de rede/provider; falhas de inicialização/runtime por drift de env.
- Modificação segura: Adicionar probes de health para dependência de auth e runbooks operacionais explícitos para rotação de chave/projeto.
- Cobertura de teste: Não há testes de contrato simulando modos de falha de JWKS.

## Limites de Escala

**O volume de requisições da API escala diretamente com round-trips ao banco de dados:**
- Capacidade atual: Não medida no repo.
- Limite: Queries sem paginação e sem proteções de cache/rate-limit degradarão com o crescimento de tenant.
- Sintomas no limite: Endpoints de listagem p95/p99 mais lentos, maior CPU de DB, aumento de taxas de erro durante picos.
- Caminho de escala: Adicionar paginação, índices, throttling e cache antes do crescimento de tráfego em produção.

**O endpoint de assinatura de storage pode se tornar um vetor quente de abuso:**
- Capacidade atual: Não medida no repo.
- Limite: Sem controles de cota por usuário/workspace.
- Sintomas no limite: Alta emissão de URL assinada, aumento de custo de operação de storage, picos de carga motivados por abuso.
- Caminho de escala: Aplicar cotas por usuário/workspace, auditoria de requisições e alertas de anomalia.

## Dependências em Risco

**Risco de incompatibilidade Jest + toolchain ESM na stack de testes do backend:**
- Risco: A stack de testes atual falha com caminho moderno de dependência ESM (`jose`).
- Files: `backend/package.json`, `backend/test/jest-e2e.json`
- Impacto: A detecção de regressões está efetivamente desativada.
- Plano de migração: Alinhar estratégia Jest/ts-jest para ESM (ou mover testes de backend para setup compatível com SWC/Vitest).

**Stack de frameworks de alta cadência com proteção limitada contra regressão automatizada:**
- Risco: Atualizações major de Expo/React/Nest podem introduzir comportamentos quebrados sem testes suficientes.
- Files: `package.json`, `backend/package.json`
- Impacto: Fricção em upgrades e descoberta tardia de defeitos de runtime.
- Plano de migração: Estabelecer CI com verificações smoke/e2e antes dos ciclos de atualização de dependências.

## Funcionalidades Críticas Ausentes

**Aplicação de RBAC em nível de workspace:**
- Problema: O enum de papel existe, mas não é aplicado nos fluxos de paciente/caso/storage.
- Files: `backend/src/common/enums/role.enum.ts`, `backend/src/workspaces/workspaces.service.ts`
- Contorno atual: Confiar apenas no contexto de usuário autenticado.
- Bloqueia: Release de produção multi-tenant seguro.
- Complexidade de implementação: Média.

**Trilha de auditoria operacional para dados sensíveis e acesso a arquivos:**
- Problema: Não há caminho de log imutável para quem acessou/alterou registros de paciente/caso/storage.
- Files: `backend/src/patients/patients.service.ts`, `backend/src/cases/cases.service.ts`, `backend/src/storage/storage.service.ts`
- Contorno atual: Nenhum no código.
- Bloqueia: Postura de compliance e qualidade de resposta a incidentes.
- Complexidade de implementação: Média a alta.

**Fluxos de produto no frontend (auth/workspace/patient/case) não estão implementados:**
- Problema: A UI ainda entrega rotas iniciais/demo.
- Files: `app/(tabs)/index.tsx`, `app/(tabs)/explore.tsx`
- Contorno atual: Backend testado manualmente via chamadas de API.
- Bloqueia: Validação com usuário final e testes de integração realistas.
- Complexidade de implementação: Alta.

## Lacunas de Cobertura de Testes

**Faltam testes de fronteira de autorização:**
- O que não é testado: Negação de acesso entre workspaces para pacientes/casos/storage.
- Files: `backend/src/patients/*`, `backend/src/cases/*`, `backend/src/storage/*`
- Risco: Regressões de isolamento de tenant podem ser entregues sem serem percebidas.
- Prioridade: Alta.
- Dificuldade para testar: Média (exige fixtures seedados de múltiplos usuários/múltiplos workspaces).

**Faltam testes de integração de auth (register/login/verificação de token):**
- O que não é testado: Ciclo de vida completo do token e modos de falha (token expirado, issuer inválido, problemas na busca de JWKS).
- Files: `backend/src/auth/*`, `backend/src/common/auth/supabase-auth.guard.ts`
- Risco: Falhas de auth em runtime descobertas apenas em QA manual/produção.
- Prioridade: Alta.
- Dificuldade para testar: Média.

**Faltam testes de segurança de storage:**
- O que não é testado: Validação de política de path, restrições de bucket, limites de TTL e comportamento de abuso.
- Files: `backend/src/storage/storage.controller.ts`, `backend/src/storage/storage.service.ts`
- Risco: Regressões de segurança e uso indevido de storage com alto custo.
- Prioridade: Alta.
- Dificuldade para testar: Média.

**A suíte e2e atual não é uma rede de segurança:**
- O que não é testado: Rotas reais da API (`/api/v1/health`, auth, workspace, patient, case, storage).
- File: `backend/test/app.e2e-spec.ts`
- Risco: Falsa confiança causada por testes de scaffold desatualizados/com falha.
- Prioridade: Alta.
- Dificuldade para testar: Baixa a média depois que o test harness for corrigido.

---

*Auditoria de preocupações: 2026-03-04*
*Atualize conforme problemas forem corrigidos ou novos forem descobertos*
