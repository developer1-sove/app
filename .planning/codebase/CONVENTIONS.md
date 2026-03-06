# Convenções de Código

**Data da Análise:** 2026-03-04

## Padrões de Nomenclatura

**Arquivos:**
- O frontend usa lowercase/kebab-case em arquivos de feature e componentes: `app/modal.tsx`, `components/themed-text.tsx`, `hooks/use-theme-color.ts`.
- Arquivos estruturais do Expo Router usam os nomes do framework literalmente: `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`.
- Módulos de backend usam o padrão de sufixo do NestJS com nomes de arquivo em kebab-case: `backend/src/auth/auth.controller.ts`, `backend/src/auth/auth.service.ts`, `backend/src/auth/auth.module.ts`.
- DTOs seguem consistentemente a nomenclatura `*.dto.ts` sob pastas `dto/` por módulo: `backend/src/patients/dto/create-patient.dto.ts`.
- Interfaces/enums usam sufixo e kebab-case no nível de arquivo: `backend/src/common/auth/supabase-user.interface.ts`, `backend/src/common/enums/role.enum.ts`.
- Testes atualmente usam padrão de sufixo e2e: `backend/test/app.e2e-spec.ts`.

**Funções:**
- Funções/métodos são camelCase (`createSignedReadUrl`, `listByWorkspace`, `validateEnv`).
- Métodos assíncronos de serviço omitem sufixo `Async` (`register`, `login`, `create`, `listByPatient`).
- Handlers de controller têm nomes curtos orientados a verbos (`list`, `create`, `login`, `register`, `check`).
- Componentes React usam nomes de função em PascalCase mesmo quando o nome do arquivo é kebab-case (`ThemedText` em `components/themed-text.tsx`).

**Variáveis:**
- Variáveis locais usam camelCase (`moduleFixture`, `targetBucket`, `colorScheme`, `scrollOffset`).
- Constantes usam UPPER_SNAKE_CASE para valores em nível de módulo (`HEADER_HEIGHT` em `components/parallax-scroll-view.tsx`).
- Valores de fallback/padrão geralmente são capturados em variáveis locais explícitas (`const expires = ...`, `const targetBucket = ...`).

**Tipos:**
- Classes e type aliases usam PascalCase (`CreateWorkspaceDto`, `SupabaseJwtUser`, `ThemedTextProps`).
- Interfaces/tipos evitam prefixos `I` (`SupabaseJwtUser`, não `ISupabaseJwtUser`).
- Enums de Prisma e domínio usam nomes de tipo em PascalCase com valores UPPER_SNAKE_CASE no schema (`WorkspaceRole.ADMIN`, `CaseStatus.IN_PROGRESS` em `backend/prisma/schema.prisma`).

## Estilo de Código

**Formatação:**
- A formatação do backend é orientada por Prettier via `backend/package.json` (`npm run format`) e plugin Prettier do ESLint (`backend/eslint.config.mjs`).
- A formatação do frontend é orientada pela stack de ESLint do Expo em `eslint.config.js`.
- Ponto e vírgula e aspas simples são usados consistentemente em arquivos TS/TSX (`backend/src/main.ts`, `components/themed-view.tsx`).
- Vírgulas finais e formatação multilinha de objetos/arrays seguem os padrões default do Prettier (vistos em `backend/src/main.ts`, `app/(tabs)/explore.tsx`).
- A indentação é de 2 espaços nos arquivos fonte.

**Linting:**
- Config de lint do frontend: `eslint.config.js` com `eslint-config-expo/flat` e `dist/*` ignorado.
- Config de lint do backend: `backend/eslint.config.mjs` usando `@eslint/js`, regras recomendadas com type-check do `typescript-eslint` e `eslint-plugin-prettier/recommended`.
- Customizações de regra do backend:
- `@typescript-eslint/no-explicit-any` desativada.
- `@typescript-eslint/no-floating-promises` definida como `warn`.
- `@typescript-eslint/no-unsafe-argument` definida como `warn`.
- `prettier/prettier` aplicada como `error` com `endOfLine: auto`.

## Organização de Imports

**Ordem:**
1. Imports de framework/externos primeiro (`@nestjs/common`, `@supabase/supabase-js`, `react-native`).
2. Módulos internos do projeto em seguida (`../prisma/prisma.service`, `@/hooks/use-color-scheme`).
3. Imports somente de tipo são usados quando prático (`import type { SupabaseJwtUser } from '../common/auth/supabase-user.interface';`).

**Agrupamento:**
- A maioria dos arquivos separa imports externos e internos com uma linha em branco (`backend/src/workspaces/workspaces.controller.ts`, `components/themed-text.tsx`).
- Os imports são geralmente estáveis e legíveis, sem ordenação alfabética estrita em todo lugar.

**Path Aliases:**
- O alias de frontend `@/*` mapeia para a raiz do projeto em `tsconfig.json` e é usado amplamente (`@/components/themed-text`, `@/constants/theme`).
- O backend usa imports relativos em vez de path aliases (`../common/auth/supabase-auth.guard`).

## Tratamento de Erros

**Padrões:**
- Serviços/guards do backend lançam exceções HTTP do NestJS para falhas visíveis em requisição:
- `UnauthorizedException` em `backend/src/auth/auth.service.ts` e `backend/src/common/auth/supabase-auth.guard.ts`.
- `BadRequestException` em `backend/src/storage/storage.service.ts`.
- A validação de bootstrap de configuração lança `Error` simples em `backend/src/config/env.validation.ts`.
- O fluxo de sucesso favorece verificações de guarda antecipadas e lançamento imediato (`if (error || !data) { throw ... }`).

**Tipos de Erro:**
- Falhas de autenticação/validação de token mapeiam para `UnauthorizedException`.
- Falhas da API de storage mapeiam para `BadRequestException`.
- Má configuração de ambiente falha rapidamente na inicialização com mensagens de validação agregadas.

**Logging:**
- Nenhum logger centralizado (`Logger`, `pino`, `winston`) é usado atualmente nos caminhos de código-fonte.
- Uso de `console.*` no código-fonte da aplicação/backend é efetivamente ausente nos arquivos analisados.
- Mensagens de exceção são hoje o principal canal observável de diagnóstico.

## Comentários

**Quando Comentar:**
- Densidade mínima de comentários no backend; o código é majoritariamente autoexplicativo por meio dos padrões NestJS/Prisma.
- Arquivos de template/iniciais do frontend incluem comentários explicativos onde o comportamento da plataforma não é óbvio (por exemplo em `components/external-link.tsx`, `components/ui/icon-symbol.tsx`).

**JSDoc/TSDoc:**
- Não é uma convenção obrigatória no codebase atual.
- Tipos TypeScript e decorators de DTO são mais utilizados do que docblocks.

**Comentários TODO:**
- Nenhuma convenção ativa de comentários TODO/FIXME foi observada nos arquivos analisados.

## Design de Funções

**Tamanho:**
- Métodos de controller são intencionalmente enxutos, delegando para services (`backend/src/auth/auth.controller.ts`, `backend/src/patients/patients.controller.ts`).
- Métodos de service têm tamanho moderado com operações diretas de Prisma/Supabase (`backend/src/auth/auth.service.ts`, `backend/src/storage/storage.service.ts`).

**Parâmetros:**
- Handlers de backend preferem decorators explícitos de parâmetro (`@Body() dto`, `@Query('workspaceId') workspaceId`).
- Classes DTO são usadas para agrupar/validar campos de requisição em endpoints de escrita.
- Argumentos opcionais são usados para comportamento de fallback (`email?: string`, `bucket?: string`).

**Valores de Retorno:**
- Services retornam objetos simples ou entidades Prisma diretamente, sem camada dedicada de mapeamento de resposta.
- Funções de guard e validação retornam booleanos/dados ou lançam exceções; nenhum padrão `Result<T, E>` foi observado.

## Design de Módulos

**Exports:**
- O backend usa exports de classe por convenção de arquivo do NestJS (`export class AuthService {}`).
- Exports de componentes no frontend são mistos:
- Named exports em componentes utilitários (`export function ThemedText`, `export function Collapsible`).
- Default exports para telas de rota/wrappers de layout (`app/_layout.tsx`, `app/(tabs)/index.tsx`, `components/parallax-scroll-view.tsx`).

**Barrel Files:**
- Nenhuma estratégia de export barrel com `index.ts` é usada nas pastas de módulo de frontend/backend.
- Módulos são importados via caminhos de arquivo explícitos.

## Resumo de Padrões Transversais

- O codebase favorece convenções de framework em vez de regras de arquitetura customizadas: padrões Expo Router em `app/` e separação NestJS de module/controller/service em `backend/src/*`.
- O tratamento de requisições com foco em validação é centralizado por `ValidationPipe` em `backend/src/main.ts` e decorators de DTO em `backend/src/**/dto/*.ts`.
- O tratamento de erro é explícito e baseado em exceções, com baixa abstração e baixa cerimônia.
- A nomenclatura e o uso de tipos são suficientemente consistentes para sustentar extensão previsível dos módulos existentes.

*Análise de convenções: 2026-03-04*
*Atualizar quando os padrões mudarem*
