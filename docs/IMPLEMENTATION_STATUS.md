# Implementation Status

Última atualização: 2026-03-04 16:39 -03

## Objetivo do documento

Registrar de forma clara o que já foi implementado no projeto `app1`, o que foi validado e o que ainda está pendente.

## 1. Fundação do projeto

Concluído:
- Repositório Git inicializado e conectado ao GitHub correto (`developer1-sove/app1`)
- App base criado com Expo + React Native + TypeScript
- Estrutura monorepo definida com app cliente e backend separado

## 2. Stack e arquitetura adotadas

Concluído:
- Frontend: Expo Router + React Native
- Backend: NestJS
- ORM: Prisma
- Infra de produto: Supabase (Postgres + Auth + Storage)

Decisão arquitetural:
- Backend permanece como camada de regras de negócio
- Supabase é a infraestrutura principal (não Docker local)

## 3. Backend implementado

Concluído:
- API NestJS criada em `backend/`
- Configuração global com validação de ambiente (`zod`)
- Prefixo global de API: `/api/v1`
- Validação global de DTOs com `class-validator`

Módulos criados:
- `health`
- `auth`
- `workspaces`
- `patients`
- `cases`
- `storage`
- `prisma`

## 4. Modelo de dados (Prisma)

Concluído:
- Schema do domínio principal implementado em `backend/prisma/schema.prisma`

Entidades já modeladas:
- `users`
- `workspaces`
- `workspace_members`
- `photo_templates`
- `template_angles`
- `patients`
- `consents`
- `cases`
- `sessions`
- `session_photos`
- `results`

Status de banco:
- Migração inicial aplicada via MCP Supabase no projeto `app1` (`pcnxhqrclnfbqmthdhzf`)
- Tabelas confirmadas no schema `public`

## 5. Autenticação e autorização

Concluído:
- Registro/login integrados ao Supabase Auth
- Validação de JWT via JWKS do Supabase
- Endpoints protegidos com guard de autenticação (`Bearer token`)

Observação:
- `service_role` não é token de sessão de usuário; endpoints protegidos exigem `accessToken` de login

## 6. Storage de imagens

Concluído:
- Endpoint para geração de URL assinada de upload
- Endpoint para geração de URL assinada de leitura
- Integração feita com Supabase Storage via backend

## 7. Endpoints disponíveis hoje

Base URL local: `http://localhost:4000/api/v1`

Disponíveis:
- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `GET /workspaces`
- `POST /workspaces`
- `GET /patients?workspaceId=...`
- `POST /patients`
- `GET /cases?patientId=...`
- `POST /cases`
- `POST /storage/signed-upload-url`
- `GET /storage/signed-read-url?path=...`

## 8. Validações realizadas

Concluído:
- Build do backend validado
- Geração do Prisma Client validada
- Fluxo de login validado com usuário de teste
- Endpoint protegido de workspaces validado
- Criação de workspace de teste validada (`Clinic Alpha`)

## 9. Documentação já existente

Concluído:
- `docs/SETUP_SUPABASE.md`
- `docs/ARCHITECTURE.md`
- `docs/PROJECT_RUNBOOK.md`

Este documento complementa os anteriores com foco em status de execução.

## 10. Pendências prioritárias

Próximos passos recomendados:
- Implementar RBAC real por workspace (não só autenticação)
- Definir e aplicar políticas de RLS no Supabase
- Implementar fluxo completo de templates/ângulos/sessões/resultados na API
- Adicionar trilha de auditoria para acesso e alteração de dados sensíveis
- Criar testes automatizados de integração (auth + workspaces + storage)
- Remover ou limpar dados de teste antes de ambiente de produção

## 11. Segurança operacional

Atenções:
- Rotacionar `SUPABASE_SERVICE_ROLE_KEY` após uso em sessões compartilhadas
- Manter `.env` fora do versionamento
- Garantir bucket privado no Supabase Storage

