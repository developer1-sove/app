# Padrões de Teste

**Data da Análise:** 2026-03-04

## Framework de Teste

**Runner:**
- Jest é o único runner de testes configurado neste repositório (`backend/package.json`).
- A configuração de testes unitários do backend está embutida em `backend/package.json` (chave `jest`, `testRegex: .*\.spec\.ts$`, `rootDir: src`).
- A configuração e2e do backend está em `backend/test/jest-e2e.json` (`testRegex: .e2e-spec.ts$`, `testEnvironment: node`).
- Nenhuma configuração de runner de testes de frontend (nenhuma config Vitest/Jest no código da app raiz) foi encontrada.

**Biblioteca de Asserção:**
- `expect` embutido do Jest é usado para asserções.
- `supertest` é usado para expectativas em nível HTTP em e2e (`backend/test/app.e2e-spec.ts`).

**Comandos de Execução:**
```bash
npm --prefix backend run test           # Run backend Jest tests
npm --prefix backend run test:watch     # Watch mode
npm --prefix backend run test:cov       # Coverage report
npm --prefix backend run test:e2e       # E2E suite via backend/test/jest-e2e.json
```

## Organização dos Arquivos de Teste

**Localização:**
- Testes E2E estão atualmente em `backend/test/`.
- Nenhum arquivo `*.spec.ts` ou `*.test.ts` existe atualmente dentro de `backend/src/`.
- Nenhum teste foi encontrado em `app/`, `components/` ou `hooks/`.

**Nomenclatura:**
- O arquivo e2e existente segue `*.e2e-spec.ts`: `backend/test/app.e2e-spec.ts`.
- Convenções de nomenclatura de unit/integration estão configuradas, mas ainda não exercitadas por arquivos reais.

**Estrutura:**
```text
backend/
  src/
    auth/
    cases/
    patients/
    storage/
    workspaces/
    ...
  test/
    app.e2e-spec.ts
    jest-e2e.json
```

## Estrutura de Testes

**Organização de Suíte:**
```typescript
describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer()).get('/').expect(200).expect('Hello World!');
  });
});
```
Source: `backend/test/app.e2e-spec.ts`.

**Padrões:**
- O estilo e2e atual inicializa uma aplicação Nest completa em `beforeEach`.
- As asserções são expectativas `supertest` em estilo de encadeamento.
- Hooks de teardown `afterEach`/`afterAll` não são usados atualmente no arquivo de teste existente.

## Mocking

**Framework:**
- APIs de mocking do Jest estão disponíveis pela escolha do framework, mas não são usadas na suíte de testes atual.
- Nenhum `jest.mock`, spies ou mocks manuais de módulo foram encontrados.

**Padrões:**
- Ainda não existe um padrão estabelecido de factory de mock/fake.
- O teste e2e atual usa wiring real de módulo (`AppModule`) em vez de substituir dependências.

**O que Mockar (padrão inferido de próximo passo a partir da arquitetura):**
- Limites de serviços externos em services de backend:
- Chamadas do cliente Supabase auth/storage em `backend/src/auth/auth.service.ts` e `backend/src/storage/storage.service.ts`.
- Chamadas do cliente Prisma em testes unitários de service (`backend/src/*/*.service.ts`).

**O que NÃO Mockar (inferido):**
- Contratos puros de validação de DTO (`backend/src/**/dto/*.ts`) podem ser testados diretamente com pipeline de validação.
- Helpers/hooks puros e leves de UI (por exemplo `hooks/use-theme-color.ts`) podem ser testados sem mocks de rede.

## Fixtures e Factories

**Estado Atual:**
- Não existe diretório compartilhado de fixtures (por exemplo `backend/test/fixtures/`).
- Nenhum helper de factory foi encontrado para objetos de domínio como payloads de workspace/patient/case.

**Estilo Observado de Dados Inline:**
- O teste existente mantém os dados inline e mínimos (`backend/test/app.e2e-spec.ts`).

## Cobertura

**Requisitos:**
- A geração de cobertura está configurada (`npm --prefix backend run test:cov`).
- Nenhum limite mínimo explícito de cobertura (por exemplo `coverageThreshold`) foi encontrado em `backend/package.json` ou `backend/test/jest-e2e.json`.
- Nenhuma imposição de CI para metas de cobertura está visível nos arquivos do repositório analisados.

**Configuração:**
- A config Jest do backend define `collectCoverageFrom: ["**/*.(t|j)s"]` e `coverageDirectory: ../coverage` em `backend/package.json`.
- Espera-se que a cobertura efetiva esteja baixa/vazia para módulos-fonte do backend porque existe apenas um teste e2e e não há testes `src/**/*.spec.ts`.

**Ver Cobertura:**
```bash
npm --prefix backend run test:cov
# Report output directory: backend/coverage (relative to backend config)
```

## Tipos de Teste

**Testes Unitários:**
- O suporte de framework existe (`testRegex: .*\.spec\.ts$`), mas nenhum arquivo de teste unitário está presente.
- Ainda não existe um estilo estabelecido de teste unitário para services/controllers.

**Testes de Integração:**
- Nenhuma suíte dedicada de testes de integração (por exemplo testes de módulo com DB) foi encontrada.

**Testes E2E:**
- Presentes, mas mínimos: um arquivo (`backend/test/app.e2e-spec.ts`).
- Usa bootstrapping completo da aplicação Nest com `@nestjs/testing` e `supertest`.
- O teste atualmente mira `GET /`, enquanto o runtime da API define prefixo global `api/v1` e a rota implementada no controller é `GET /health` (veja `backend/src/main.ts` e `backend/src/health/health.controller.ts`), indicando possível desvio na relevância do teste.

## Padrões Comuns

**Teste Assíncrono:**
- Inicialização assíncrona com `await` em `beforeEach` é o único padrão assíncrono observado (`backend/test/app.e2e-spec.ts`).

**Teste de Erro:**
- Atualmente não existem testes explícitos de caminho de exceção para fluxos de auth/storage/workspace/patient/case.

**Teste de Snapshot:**
- Testes de snapshot não são usados.

## Postura Atual de Testes (Resumo)

- A infraestrutura de testes está parcialmente preparada no backend, mas a cobertura prática é muito limitada.
- O frontend atualmente não possui configuração de testes automatizados.
- Ainda não há convenções estabelecidas de mocking/factory; elas devem ser definidas quando as primeiras suítes unit/integration forem introduzidas.
- A maior parte do comportamento crítico de negócio em `backend/src/auth`, `backend/src/workspaces`, `backend/src/patients`, `backend/src/cases` e `backend/src/storage` está atualmente sem testes em suítes automatizadas.

*Análise de testes: 2026-03-04*
*Atualizar quando os padrões de teste mudarem*
