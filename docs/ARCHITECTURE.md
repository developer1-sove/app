# Arquitetura Atual

## Visão geral

- App (Expo): interface mobile/web
- API (NestJS): regras de negócio, validações, orquestração
- Prisma: acesso transacional ao Postgres (Supabase)
- Supabase Auth: identidade e emissão de JWT
- Supabase Storage: upload e leitura com URL assinada

## Fluxo de autenticação

1. App chama `POST /auth/register` ou `POST /auth/login`
2. API delega autenticação ao Supabase Auth
3. API retorna `accessToken` da sessão Supabase
4. Endpoints protegidos validam token via JWKS do projeto Supabase

## Modelo de dados

Schema em `backend/prisma/schema.prisma`:

- `users` (mapeia usuário Supabase para domínio interno)
- `workspaces`, `workspace_members`
- `photo_templates`, `template_angles`
- `patients`, `consents`
- `cases`, `sessions`, `session_photos`, `results`

## Segurança

- Validação de payloads com `class-validator`
- JWT validado por assinatura pública (JWKS)
- Storage com URL assinada (não expõe URL pública permanente)
