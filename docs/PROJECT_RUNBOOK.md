# Project Runbook

Guia para retomar rapidamente o desenvolvimento.

## Rotina diária

1. `git pull`
2. `npm install`
3. `npm --prefix backend install`
4. conferir `backend/.env`
5. `npm run backend:start:dev`
6. `npm start`

## Comandos-chave

- Build backend: `npm run backend:build`
- Prisma generate: `npm run backend:prisma:generate`
- Aplicar schema no banco: `npm run backend:db:push`

## Checklist antes de iniciar feature

- Supabase projeto acessível
- Bucket de storage existente
- Auth Email/Password habilitado
- Token de login obtido e testado em endpoint protegido

## Checklist antes de release

- Build backend sem erros
- Fluxo auth/register/login validado
- Upload por URL assinada validado
- Regras de domínio do módulo alterado cobertas por testes

## Próximas entregas recomendadas

1. Guardas de autorização por workspace (RBAC de fato)
2. Módulo de templates/ângulos/sessões completo
3. Logs/auditoria para acesso de dados sensíveis
4. Consentimento digital com trilha imutável
5. CI com lint + build + testes + prisma format/check
