# Estrutura do Codebase

**Data da Análise:** 2026-03-04

## Layout de Diretórios

```text
app1/
├── app/                    # Telas do Expo Router e layouts de navegação
│   └── (tabs)/            # Rotas do grupo de abas (`index.tsx`, `explore.tsx`, `_layout.tsx`)
├── assets/                 # Assets estáticos do app (icons, splash, logos)
│   └── images/            # Recursos de imagem PNG usados por configuração do Expo e telas
├── backend/                # Aplicação de API NestJS
│   ├── src/               # Módulos/controllers/services do código-fonte de runtime
│   ├── prisma/            # Schema Prisma e artefatos SQL de bootstrap
│   ├── test/              # Scaffold de teste E2E e config Jest e2e
│   └── dist/              # Saída de build (código backend compilado)
├── components/             # Componentes de UI reutilizáveis e primitivas de UI
│   └── ui/                # Subcomponentes específicos de UI (collapsible, abstração de ícone)
├── constants/              # Constantes compartilhadas/tokens de tema
├── docs/                   # Documentação do projeto e runbooks
├── hooks/                  # Hooks React reutilizáveis para comportamento de tema/cor
├── scripts/                # Scripts auxiliares do repositório (utilitário de reset)
├── .planning/              # Artefatos de planejamento
│   └── codebase/          # Docs de mapeamento do codebase (`ARCHITECTURE.md`, `STRUCTURE.md`, etc.)
├── app.json                # Configuração do app Expo
├── package.json            # Scripts da app raiz e dependências frontend
├── tsconfig.json           # Config TypeScript da raiz (frontend)
└── eslint.config.js        # Config ESLint da raiz (preset Expo)
```

## Propósitos dos Diretórios

**`app/`:**
- Objetivo: UI e navegação em nível de rota para Expo Router.
- Contém: Arquivos de tela (`*.tsx`) e wrappers de layout `_layout.tsx`.
- Arquivos principais: `app/_layout.tsx`, `app/modal.tsx`, `app/(tabs)/_layout.tsx`.
- Subdiretórios: `app/(tabs)/` para telas agrupadas de navegação por abas.

**`components/`:**
- Objetivo: Componentes de apresentação reutilizáveis usados por rotas.
- Contém: Wrappers com tema, componentes de comportamento, componentes de abstração de plataforma.
- Arquivos principais: `components/themed-text.tsx`, `components/parallax-scroll-view.tsx`, `components/haptic-tab.tsx`.
- Subdiretórios: `components/ui/` para widgets de UI reutilizáveis e abstração de ícone.

**`hooks/`:**
- Objetivo: Lógica de hooks compartilhados para schema de cor e resolução de valores de tema.
- Contém: Hooks específicos de plataforma e genéricos.
- Arquivos principais: `hooks/use-color-scheme.ts`, `hooks/use-color-scheme.web.ts`, `hooks/use-theme-color.ts`.
- Subdiretórios: Nenhum (flat).

**`constants/`:**
- Objetivo: Constantes/tokens de UI compartilhados.
- Contém: Cores de tema/mapeamentos de fonte.
- Arquivos principais: `constants/theme.ts`.
- Subdiretórios: Nenhum.

**`backend/src/`:**
- Objetivo: Código de runtime da API organizado por feature modules.
- Contém: `*.module.ts`, `*.controller.ts`, `*.service.ts`, classes DTO, utilitários comuns de auth.
- Arquivos principais: `backend/src/main.ts`, `backend/src/app.module.ts`, `backend/src/common/auth/supabase-auth.guard.ts`.
- Subdiretórios: Módulos de domínio (`auth/`, `workspaces/`, `patients/`, `cases/`, `storage/`), infraestrutura (`prisma/`, `config/`, `common/`).

**`backend/prisma/`:**
- Objetivo: Fonte da verdade do modelo de dados e snapshot SQL de bootstrap.
- Contém: Schema Prisma + script SQL init.
- Arquivos principais: `backend/prisma/schema.prisma`, `backend/prisma/init_schema.sql`.
- Subdiretórios: Nenhum.

**`backend/test/`:**
- Objetivo: Arquivos de teste e2e do backend e config Jest e2e.
- Contém: `*.e2e-spec.ts`, `jest-e2e.json`.
- Arquivos principais: `backend/test/app.e2e-spec.ts`, `backend/test/jest-e2e.json`.
- Subdiretórios: Nenhum.

**`docs/`:**
- Objetivo: Documentação humana para setup, snapshot de arquitetura, runbook e status.
- Contém: Docs Markdown mais um artefato de planejamento `.docx`.
- Arquivos principais: `docs/SETUP_SUPABASE.md`, `docs/PROJECT_RUNBOOK.md`, `docs/IMPLEMENTATION_STATUS.md`.
- Subdiretórios: Nenhum.

**`scripts/`:**
- Objetivo: Scripts operacionais em nível de repositório.
- Contém: Script Node para resetar layout inicial do Expo.
- Arquivos principais: `scripts/reset-project.js`.
- Subdiretórios: Nenhum.

## Localizações de Arquivos-Chave

**Pontos de Entrada:**
- `package.json` - Declaração de entrada de runtime frontend (`expo-router/entry`) e scripts de orquestração da raiz.
- `app/_layout.tsx` - Definição da stack raiz do Expo Router.
- `backend/src/main.ts` - Bootstrap do NestJS e entrada do servidor API.
- `backend/src/app.module.ts` - Composição do grafo de módulos raiz do backend.

**Configuração:**
- `app.json` - Metadados do app Expo, plugins, comportamento nativo/web.
- `tsconfig.json` - Configurações TS da raiz + alias `@/*` para frontend.
- `eslint.config.js` - Config de lint frontend (preset flat Expo).
- `backend/tsconfig.json` - Opções do compilador TypeScript do backend.
- `backend/eslint.config.mjs` - Lint do backend e integração Prettier.
- `backend/nest-cli.json` - Comportamento de build/sourceRoot do Nest.
- `backend/src/config/env.validation.ts` - Validação de schema de ambiente em runtime.

**Lógica Central:**
- `backend/src/*/*.controller.ts` - Limite de rota HTTP.
- `backend/src/*/*.service.ts` - Orquestração de caso de uso e chamadas externas/database.
- `backend/src/prisma/prisma.service.ts` - Abstração compartilhada de cliente DB.
- `backend/prisma/schema.prisma` - Definições de entidades de domínio e relações.
- `components/` + `app/` - Comportamento de renderização frontend e implementação de rotas.

**Testes:**
- `backend/test/app.e2e-spec.ts` - Scaffold E2E existente.
- `backend/test/jest-e2e.json` - Config de runner de teste E2E.

**Documentação:**
- `README.md` - Visão geral do monorepo e quickstart.
- `docs/ARCHITECTURE.md` - Resumo de arquitetura anterior.
- `docs/SETUP_SUPABASE.md` - Setup de ambiente backend/Supabase.
- `.planning/codebase/` - Docs gerados de mapeamento do codebase para workflows de planejamento.

## Convenções de Nomenclatura

**Arquivos:**
- Arquivos de rota frontend: `index.tsx`, `_layout.tsx`, `modal.tsx` sob diretórios de rota (`app/`).
- Arquivos de componente frontend: kebab-case (ex.: `themed-text.tsx`, `parallax-scroll-view.tsx`).
- Arquivos de feature backend: `<feature>.<role>.ts` (ex.: `workspaces.controller.ts`, `workspaces.service.ts`, `workspaces.module.ts`).
- Arquivos DTO backend: `dto/<action>-<entity>.dto.ts` (ex.: `create-patient.dto.ts`).
- Arquivos de teste: `*.e2e-spec.ts` em `backend/test/`.

**Diretórios:**
- Diretórios de feature backend usam nomes de domínio no plural (`workspaces/`, `patients/`, `cases/`).
- Preocupações compartilhadas de backend agrupadas em `common/`, `config/`, `prisma/`.
- Rotas frontend usam grupos Expo Router com parênteses (`app/(tabs)/`).

**Padrões Especiais:**
- `_layout.tsx` define escopo de layout de navegação para subárvore de rota.
- Sufixo `.ios.tsx` denota implementação específica de plataforma (`components/ui/icon-symbol.ios.tsx`).
- Alias de import `@/*` é usado em todo frontend (`tsconfig.json`).

## Onde Adicionar Novo Código

**Nova Tela/Feature Frontend:**
- Código principal: `app/` (ou `app/(tabs)/` se rota no escopo de abas).
- Componente de UI compartilhado: `components/` ou `components/ui/`.
- Hooks/constants: `hooks/` e `constants/` quando reutilizados.

**Novo Módulo de Domínio Backend:**
- Implementação: `backend/src/<feature>/` com trio controller/service/module.
- Contratos DTO: `backend/src/<feature>/dto/`.
- Mudanças de persistência: `backend/prisma/schema.prisma` (+ workflow de migração).
- Helpers compartilhados/auth se reutilizáveis: `backend/src/common/`.

**Nova Rota/Endpoint:**
- Definição: `backend/src/<feature>/<feature>.controller.ts`.
- Lógica do handler: `backend/src/<feature>/<feature>.service.ts`.
- Contrato de request: `backend/src/<feature>/dto/*.dto.ts`.

**Novos Testes:**
- E2E backend: `backend/test/`.
- Testes unitários backend (posicionamento convencional, atualmente escasso): ao lado do código-fonte como `*.spec.ts` em `backend/src/`.

**Utilitários:**
- Utilitários frontend: co-localizar em `hooks/` ou adicionar arquivo utilitário focado em `components/` se ligado à UI.
- Utilitários backend cross-feature: `backend/src/common/`.
- Scripts operacionais: `scripts/` (raiz) para automação do repositório.

## Diretórios Especiais

**`backend/dist/`:**
- Objetivo: Saída compilada do backend.
- Fonte: Gerado por build do Nest (`npm run backend:build`).
- Commitado: Atualmente presente na working tree; tratar como artefato gerado.

**`backend/node_modules/` e `node_modules/` na raiz:**
- Objetivo: Dependências instaladas.
- Fonte: Gerado por npm install.
- Commitado: Não.

**`.planning/codebase/`:**
- Objetivo: Documentos persistentes de mapeamento do codebase consumidos por workflows de planejamento.
- Fonte: Gerado/atualizado por workflows e agentes de mapeamento.
- Commitado: Destinado a ser commitado no workflow GSD.

---

*Análise de estrutura: 2026-03-04*
*Atualizar quando estrutura de diretórios mudar*
