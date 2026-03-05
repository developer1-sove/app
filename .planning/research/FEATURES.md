# Pesquisa de Funcionalidades — BeforeAfter Pro (Brownfield)

Baseado em `PROJECT.md`, `docs/plano_primario_puro.md` e `codebase/CONCERNS.md`, esta pesquisa organiza funcionalidades em três grupos: table stakes, diferenciadores e anti-features.

## Table Stakes (obrigatórias para competir)

### 1) Fluxo fim a fim no app (auth → workspace → pacientes → casos → sessões → resultados)
- Categoria: Table Stakes
- Complexidade: Alta
- Dependências relevantes: Integração frontend Expo com API NestJS; gestão de sessão JWT; navegação mobile por contexto de workspace; contratos de API estáveis.

### 2) Isolamento multi-tenant com RBAC efetivo
- Categoria: Table Stakes
- Complexidade: Alta
- Dependências relevantes: Camada de autorização por workspace/papel no backend; revisão de endpoints de pacientes/casos/storage; testes de fronteira entre tenants.

### 3) Gestão de workspaces e membros (admin/profissional/visualizador)
- Categoria: Table Stakes
- Complexidade: Média
- Dependências relevantes: Modelo de membros já existente; convites e associação de usuários; enforcement de permissões por ação.

### 4) Gestão de pacientes com consentimento digital
- Categoria: Table Stakes
- Complexidade: Média
- Dependências relevantes: Módulo de pacientes + consentimentos; assinatura digital no app; armazenamento seguro e rastreável.

### 5) Gestão de casos e sessões com responsável no nível de caso
- Categoria: Table Stakes
- Complexidade: Média
- Dependências relevantes: Entidades de caso/sessão no domínio; UI para timeline e criação incremental de sessões; regras de vínculo paciente-modelo-profissional.

### 6) Modelos fotográficos com ângulos obrigatórios/opcionais e ordenação
- Categoria: Table Stakes
- Complexidade: Média
- Dependências relevantes: Módulos de templates/angles (ainda faltantes na API); UI de criação e edição; persistência de ordem e obrigatoriedade.

### 7) Comparativos antes/depois com layouts principais e exportação
- Categoria: Table Stakes
- Complexidade: Alta
- Dependências relevantes: Serviço de resultados; composição visual no app; exportação de imagem/PDF; política de acesso aos assets.

### 8) Segurança de storage (política de paths, TTL validado, bucket controlado)
- Categoria: Table Stakes
- Complexidade: Alta
- Dependências relevantes: Refatoração do módulo de storage; validação por DTO; regras por workspace; auditoria de emissão de URLs assinadas.

### 9) Base de testes confiável (unitário + e2e funcional)
- Categoria: Table Stakes
- Complexidade: Média
- Dependências relevantes: Correção do harness e2e (Jest/ESM); cobertura de auth, autorização e storage; CI mínima para regressão.

## Diferenciadores (vantagem competitiva real)

### 10) Captura guiada por ângulo com overlay de posicionamento
- Categoria: Diferenciador
- Complexidade: Alta
- Dependências relevantes: Integração de câmera nativa no Expo; renderização de guias por template; UX rápida em ambiente clínico.

### 11) Repositório de modelos pré-prontos por procedimento
- Categoria: Diferenciador
- Complexidade: Média
- Dependências relevantes: Curadoria inicial de templates; versionamento de modelos; clonagem para workspaces.

### 12) Portfólio público com visibilidade granular por caso
- Categoria: Diferenciador
- Complexidade: Média
- Dependências relevantes: Camada pública separada; controles de publicação por caso/resultado; garantias de anonimização quando aplicável.

### 13) Modo apresentação para consulta com paciente (fullscreen/sem ruído)
- Categoria: Diferenciador
- Complexidade: Baixa
- Dependências relevantes: Telas de resultado otimizadas; bloqueio de ações administrativas nesse modo; transições simples e estáveis.

### 14) Multimomento comparativo (até 4 momentos) com presets visuais
- Categoria: Diferenciador
- Complexidade: Média
- Dependências relevantes: Modelo de resultado flexível; engine de layout reutilizável; performance de renderização em dispositivos intermediários.

## Anti-features (o que evitar neste ciclo)

### 15) Prontuário eletrônico completo (EMR/EHR)
- Categoria: Anti-feature
- Complexidade: Muito Alta
- Dependências relevantes: Módulos clínicos extensos, compliance ampliado, integração com fluxos não focados em evolução visual.

### 16) IA para sugerir automaticamente ângulos/capturas no MVP
- Categoria: Anti-feature
- Complexidade: Alta
- Dependências relevantes: Dataset validado, pipeline de inferência e avaliação; alto risco de desvio do core antes de provar adoção básica.

### 17) Integrações externas amplas no MVP (calendário/ecossistemas clínicos)
- Categoria: Anti-feature
- Complexidade: Alta
- Dependências relevantes: Contratos de terceiros, manutenção contínua, aumento de superfície de falha sem validar o fluxo central primeiro.

### 18) Campo de anotações clínicas dentro de sessão
- Categoria: Anti-feature
- Complexidade: Média
- Dependências relevantes: Escopo funcional foi explicitamente reduzido para documentação visual; reabrir este item antecipadamente dilui foco do produto.

## Leitura de Prioridade (brownfield)

Priorizar em sequência: segurança e autorização multi-tenant, integração de fluxo mobile fim a fim, módulos ausentes de domínio (modelos/sessões/resultados/consentimento), e só então diferenciadores de experiência e portfólio.
