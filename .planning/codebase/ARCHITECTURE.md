# Arquitetura

**Data da Análise:** 2026-03-04

## Visão Geral do Padrão

**Geral:** Monorepo com shell de app frontend separado e API backend em camadas, usando Supabase como infraestrutura externa de auth/storage/database.

**Características Principais:**
- Duas superfícies de entrada em tempo de execução em um único repositório: app Expo (`app/`) e API NestJS (`backend/src/`).
- O backend segue um padrão em camadas orientado por módulos: controller -> service -> Prisma/cliente externo.
- A autenticação é baseada em token no limite da API, com verificação JWT contra Supabase JWKS.
- O modelo de domínio é centralizado no schema Prisma e consumido via `PrismaService`.

## Camadas

**Camada de Apresentação Frontend:**
- Objetivo: Renderizar UI mobile/web e rotear usuários pelas telas do Expo Router.
- Contém: Telas de rota, layout tab/stack, primitivas de UI com tema.
- Exemplos de localização: `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`, `components/themed-text.tsx`.
- Depende de: Expo Router/navigation, hooks/helpers de tema, componentes de UI.
- Usada por: Runtime nativo/web via `expo-router/entry` em `package.json`.

**Camada de Fundação de UI Frontend:**
- Objetivo: Primitivas de renderização reutilizáveis e wrappers de comportamento cross-platform.
- Contém: Wrappers com tema, abstração de ícones por plataforma, botão de aba com haptic, view parallax.
- Exemplos de localização: `components/themed-view.tsx`, `components/ui/icon-symbol.tsx`, `components/ui/icon-symbol.ios.tsx`, `hooks/use-theme-color.ts`.
- Depende de: React Native, pacotes Expo (`expo-symbols`, `expo-haptics`, `react-native-reanimated`).
- Usada por: Componentes de rota em `app/`.

**Camada de Transporte da API (Controllers + Guards do Backend):**
- Objetivo: Expor endpoints HTTP, aplicar auth, fazer parse de DTOs e delegar para services.
- Contém: Controllers NestJS, decorators de rota, ligação de guards, decorator de usuário atual.
- Exemplos de localização: `backend/src/workspaces/workspaces.controller.ts`, `backend/src/patients/patients.controller.ts`, `backend/src/common/auth/supabase-auth.guard.ts`.
- Depende de: Decorators/guards do NestJS, classes DTO, camada de service.
- Usada por: Clientes HTTP (app mobile/clientes web/admin futuros).

**Camada de Service de Aplicação/Domínio:**
- Objetivo: Implementar casos de uso e orquestrar persistência e provedores externos.
- Contém: Services de auth/workspace/patient/case/storage.
- Exemplos de localização: `backend/src/auth/auth.service.ts`, `backend/src/workspaces/workspaces.service.ts`, `backend/src/storage/storage.service.ts`.
- Depende de: `PrismaService`, `ConfigService`, criação de cliente SDK Supabase.
- Usada por: Controllers.

**Camada de Persistência + Infraestrutura Externa:**
- Objetivo: Persistir dados de domínio e intermediar operações de plataforma externa.
- Contém: Wrapper do cliente Prisma e schema; pontos de integração Supabase Auth/Storage.
- Exemplos de localização: `backend/src/prisma/prisma.service.ts`, `backend/prisma/schema.prisma`, `backend/prisma/init_schema.sql`.
- Depende de: Postgres (Supabase), configuração de ambiente.
- Usada por: Camada de service.

**Camada de Configuração/Validação de Limites:**
- Objetivo: Validar config de runtime e payloads de request nos limites da aplicação.
- Contém: schema de env com zod, validation pipe global, DTOs com class-validator.
- Exemplos de localização: `backend/src/config/env.validation.ts`, `backend/src/main.ts`, `backend/src/auth/dto/register.dto.ts`.
- Depende de: `zod`, `class-validator`, pipes do Nest.
- Usada por: Bootstrap e todas as requests de entrada da API.

## Fluxo de Dados

**Fluxo de Registro/Login de Auth:**

1. Cliente chama `POST /api/v1/auth/register` ou `POST /api/v1/auth/login` (`backend/src/auth/auth.controller.ts`).
2. A validação de DTO é aplicada pelo `ValidationPipe` global em `backend/src/main.ts`.
3. `AuthService` chama Supabase Auth (`createClient(...).auth.signUp/signInWithPassword`) em `backend/src/auth/auth.service.ts`.
4. O service faz upsert da projeção de usuário interno na tabela Prisma `User` (`backend/prisma/schema.prisma`).
5. A API retorna payload de token de acesso/refresh para o cliente.

**Fluxo CRUD Protegido (Workspaces/Patients/Cases):**

1. Cliente envia Bearer token para endpoint protegido como `GET /api/v1/workspaces`.
2. `SupabaseAuthGuard` verifica JWT via JWKS remoto (`backend/src/common/auth/supabase-auth.guard.ts`).
3. O controller injeta identidade do usuário via `@CurrentUser()` quando necessário.
4. O service executa query/mutation Prisma (`workspaceMember.findMany`, `patient.create`, `case.findMany`).
5. O resultado é retornado como JSON pelo pipeline de resposta do Nest.

**Fluxo de URL Assinada de Storage:**

1. Cliente chama `POST /api/v1/storage/signed-upload-url` ou `GET /api/v1/storage/signed-read-url`.
2. O controller delega para `StorageService` (`backend/src/storage/storage.controller.ts`).
3. O service usa cliente Supabase com service-role para chamar APIs de URL assinada do Storage (`backend/src/storage/storage.service.ts`).
4. A API retorna metadados de URL/token de curta duração para o cliente.

**Gerenciamento de Estado:**
- Frontend: apenas estado local de componente/hooks (sem container de estado global).
- Backend: tratamento stateless de requests; estado persistente em Postgres via Prisma.
- Estado de auth: bearer token fornecido por request e validado no servidor.

## Abstrações Principais

**Nest Module como Limite de Feature:**
- Objetivo: Agrupar controller + service por fatia de domínio.
- Exemplos: `backend/src/workspaces/workspaces.module.ts`, `backend/src/patients/patients.module.ts`, `backend/src/storage/storage.module.ts`.
- Padrão: Encapsulamento de feature module com dependency injection.

**Separação Controller/Service:**
- Objetivo: Manter preocupações de transporte separadas da orquestração de negócio/persistência.
- Exemplos: `backend/src/cases/cases.controller.ts` + `backend/src/cases/cases.service.ts`.
- Padrão: Controller fino, tratamento de caso de uso orientado a service.

**Singleton de PrismaService via Global Module:**
- Objetivo: Cliente compartilhado de acesso a DB em todos os services do backend.
- Exemplos: `backend/src/prisma/prisma.module.ts`, `backend/src/prisma/prisma.service.ts`.
- Padrão: Singleton injetável (provider global).

**Contratos de Limite com DTO:**
- Objetivo: Validação/normalização tipada de payloads de entrada.
- Exemplos: `backend/src/workspaces/dto/create-workspace.dto.ts`, `backend/src/cases/dto/create-case.dto.ts`.
- Padrão: Validação declarativa com decorators.

**Convenção de Arquivo de Rota (Expo Router):**
- Objetivo: Mapear entradas de filesystem para telas navegáveis.
- Exemplos: `app/(tabs)/index.tsx`, `app/modal.tsx`, `app/_layout.tsx`.
- Padrão: Roteamento por filesystem com agrupamento de layout.

## Pontos de Entrada

**Entrada do App Frontend:**
- Localização: `package.json` (`"main": "expo-router/entry"`).
- Disparadores: `npm start`, `npm run ios`, `npm run android`, `npm run web`.
- Responsabilidades: Inicializar runtime Expo e resolver árvore de rotas em `app/`.

**Entrada HTTP do Backend:**
- Localização: `backend/src/main.ts`.
- Disparadores: `npm run backend:start:dev` (raiz) / `npm run start:dev` (backend).
- Responsabilidades: Criar app Nest, definir prefixo `/api/v1`, CORS, validation pipe, escutar em `PORT`.

**Entrada de Schema do Banco de Dados:**
- Localização: `backend/prisma/schema.prisma`.
- Disparadores: `npm run backend:db:push`, `npm run backend:prisma:generate`.
- Responsabilidades: Definir modelo de dados canônico e superfície do cliente Prisma gerado.

## Tratamento de Erros

**Estratégia:** Validação de limites + exceções de framework em services/guards; ainda sem exception filter customizado centralizado.

**Padrões:**
- Guard rejeita JWT ausente/inválido com `UnauthorizedException` (`backend/src/common/auth/supabase-auth.guard.ts`).
- Falhas de integração em nível de service mapeadas para `BadRequestException`/`UnauthorizedException` (`backend/src/storage/storage.service.ts`, `backend/src/auth/auth.service.ts`).
- Violações de contrato de entrada falham cedo via `ValidationPipe` global e decorators de DTO.

## Preocupações Transversais

**Validação:**
- Validação de ambiente no startup com zod (`backend/src/config/env.validation.ts`).
- Validação de DTO de request em todos os endpoints via validation pipe global do Nest (`backend/src/main.ts`).

**Autenticação:**
- Proteção de rota com `@UseGuards(SupabaseAuthGuard)` nos controllers de workspace/patient/case/storage.
- Emissor de token/JWKS ancorado em `SUPABASE_URL`.

**Configuração:**
- `ConfigModule.forRoot({ isGlobal: true, validate: validateEnv })` em `backend/src/app.module.ts`.
- Configurações de runtime de cliente e servidor separadas entre `app.json` na raiz e schema `.env`/zod do backend.

**Observabilidade/Logging:**
- Logging padrão mínimo do Nest; nenhum logger estruturado ou módulo de tracing ligado atualmente.

---

*Análise de arquitetura: 2026-03-04*
*Atualizar quando padrões principais mudarem*
