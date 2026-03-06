# BeforeAfter Pro
## Plano Completo do Aplicativo
**Versão 1.0  —  2025**
Plataforma
iOS & Android
Modelo
SaaS / Freemium
Status
Planejamento


---


## 1. Visão Geral
O BeforeAfter Pro é um aplicativo móvel multiplataforma (iOS e Android) para organizar, registrar e apresentar resultados visuais de procedimentos médicos, odontológicos e estéticos. O app utiliza um sistema de Workspaces, Modelos fotográficos padronizados e Sessões para garantir consistência e profissionalismo nos registros.

Proposta de Valor
Profissionais da saúde e beleza geralmente registram o progresso dos tratamentos de forma improvisada, usando pastas no celular, WhatsApp ou Google Fotos. O BeforeAfter Pro resolve isso oferecendo um ambiente estruturado, seguro e profissional para esse fluxo.

Público-Alvo
Segmento
Exemplos
Saúde
Médicos, cirurgiões plásticos, dermatologistas, dentistas
Estética
Esteticistas, micropigmentadoras, tatuadores
Beleza
Cabeleireiros, maquiadores, barbeiros
Fitness
Personal trainers, nutricionistas


---


## 2. Arquitetura de Entidades
O sistema é organizado em camadas hierárquicas bem definidas:

Workspace (Empresa/Clínica)
├── Profissionais (membros com permissões)
├── Modelos (templates fotográficos)
│    ├── Nome  (ex: Rinoplastia)
│    ├── Descrição
│    └── Ângulos/Fotos necessárias
│         ex: Frente | 45° Esq | 45° Dir | 90° Esq | 90° Dir
│
└── Pacientes
     ├── Dados do paciente
     └── Casos
          ├── Modelo selecionado
          ├── Sessões
          │    ├── Sessão 1 — Pré (data X)
          │    ├── Sessão 2 — 7 dias (data X+7)
          │    └── Sessão 3 — 30 dias (data X+30)
          └── Resultados (comparativos: Sessão A x Sessão B)


---


## 3. Funcionalidades por Módulo
### 3.1 Workspaces
- Criação e personalização do workspace (nome, logo, especialidade, CNPJ)
- Suporte a múltiplos workspaces por usuário
- Convite de membros por e-mail
- Permissões: Admin, Profissional, Visualizador
- Configurações de marca (cores, marca d'água padrão)

### 3.2 Modelos
- Criação livre de modelos com nome e descrição
- Definição dos ângulos/fotos necessárias por modelo
- Ângulos marcáveis como obrigatórios ou opcionais
- Reordenação por drag and drop
- Modelos pré-prontos como ponto de partida (ex: Rinoplastia padrão, Clareamento dental)
- Reutilização em quantos pacientes/casos desejar

### 3.3 Pacientes
- Cadastro com nome ou código anônimo
- Dados básicos: data de nascimento, contato
- Termo de consentimento digital com assinatura na tela
- Histórico completo de casos por paciente
- Busca por nome, código ou tag

### 3.4 Casos & Sessões
- Criação de caso vinculado a paciente + modelo + profissional responsável
- Cada sessão tem data, rótulo e fotos dos ângulos do modelo
- Câmera com overlay guia de posicionamento por ângulo
- Timeline visual de todas as sessões
- Pré-agendamento de sessões futuras com lembrete

### 3.5 Resultados (Comparativos)
- Seleção livre de qual sessão é o 'Antes' e qual é o 'Depois'
- Comparação múltipla: até 4 momentos lado a lado
- Layouts: slider interativo, lado a lado, grade
- Personalização com marca d'água e título
- Exportação como imagem, PDF ou compartilhamento direto

### 3.6 Portfólio Público
- Perfil público configurável com link personalizado
- Controle de quais casos aparecem publicamente
- Modo apresentação: tela cheia sem interface para mostrar ao paciente


---


## 4. Fluxo de Telas
### 4.1 Onboarding & Autenticação
Splash Screen
└── Onboarding (1ª vez — 3 slides)
     └── Tela de Entrada
          ├── Login (e-mail / Google / Apple)
          └── Cadastro
               ├── Dados pessoais
               ├── Criar Workspace (nome, especialidade, CNPJ opcional)
               └── Plano (Gratuito ou Pro) → Home

💡 Múltiplos Workspaces
Um usuário pode pertencer a vários workspaces. Na entrada, ele escolhe em qual está atuando — ideal para médicos que trabalham em mais de uma clínica.

### 4.2 Home do Workspace
Home
├── Nome/logo do workspace + resumo (pacientes, modelos, casos)
├── Feed de atividades recentes
├── Atalhos: Novo Paciente | Nova Sessão
└── Bottom Navigation Bar
     ├── 🏠 Home
     ├── 👥 Pacientes
     ├── ➕ Novo (botão central destacado)
     ├── 📐 Modelos
     └── ⚙️ Configurações

### 4.3 Gestão de Modelos
Lista de Modelos
├── Cards: nome, nº de ângulos, nº de utilizações
└── Criar Modelo
     ├── Passo 1 — Nome e descrição
     ├── Passo 2 — Definir ângulos
     │    ├── Adicionar ângulo (nome livre + orientação)
     │    ├── Marcar como obrigatório ou opcional
     │    └── Reordenar por drag and drop
     └── Passo 3 — Revisão → Modelo salvo

### 4.4 Gestão de Pacientes
Lista de Pacientes
├── Busca e filtros
└── Perfil do Paciente
     ├── Dados básicos
     ├── Termo de consentimento (assinar / visualizar)
     └── Lista de Casos

Novo Paciente
├── Nome / código anônimo
├── Dados básicos (opcional)
├── Profissional responsável
└── Consentimento → opção de já criar um Caso

### 4.5 Criação de Caso
Perfil do Paciente → Novo Caso
│
├── Passo 1 — Selecionar Modelo (ex: Rinoplastia)
│
├── Passo 2 — Detalhes do Caso
│    ├── Nome/descrição, data de início
│    └── Profissional responsável
│
├── Passo 3 — Primeira Sessão
│    ├── Data + rótulo (ex: Pré-operatório)
│    ├── Grade de ângulos do modelo
│    │    └── Tap em cada ângulo → câmera com guia de posição
│    └── Anotações da sessão
│
└── → Caso criado com Sessão 1 registrada

### 4.6 Detalhe do Caso
Detalhe do Caso
├── Modelo: Rinoplastia | Status: Em andamento
├── Timeline de Sessões
│    ├── Sessão 1 — Pré-op (15/01) ✓
│    ├── Sessão 2 — 7 dias (22/01) ✓
│    └── Sessão 3 — 30 dias (14/02) ⏳ → Registrar sessão
├── Grade de fotos por sessão
├── Resultados gerados
└── Ações: Adicionar Sessão | Gerar Resultado | Exportar

### 4.7 Geração de Resultados
Detalhe do Caso → Gerar Resultado
│
├── Passo 1 — Selecionar Antes
│    └── Escolher sessão + ângulo(s)
│
├── Passo 2 — Selecionar Depois
│    └── Escolher sessão + ângulo(s)
│
├── Passo 3 — Montar Card
│    ├── Layout: lado a lado / slider / grade múltipla
│    ├── Marca d'água / logo do workspace
│    └── Título personalizado
│
└── Passo 4 — Salvar / Compartilhar
     ├── Salvar como Resultado no caso
     ├── Exportar imagem para galeria
     ├── Compartilhar (WhatsApp, Instagram, etc.)
     └── Exportar PDF completo do caso


---


## 5. Modelo de Dados
Entidade
Campos Principais
Workspace
id, nome, logo, especialidade, cnpj, plano, criado_em
Membro
id, workspace_id, usuario_id, role (admin/profissional/visualizador)
Modelo
id, workspace_id, nome, descricao, criado_em
AnguloModelo
id, modelo_id, nome, ordem, obrigatorio
Paciente
id, workspace_id, nome, codigo_anonimo, data_nasc, contato, profissional_id
Consentimento
id, paciente_id, assinatura_base64, assinado_em
Caso
id, paciente_id, modelo_id, profissional_id, nome, status, criado_em
Sessao
id, caso_id, rotulo, data, anotacoes, criado_em
FotoSessao
id, sessao_id, angulo_modelo_id, url_arquivo, criado_em
Resultado
id, caso_id, sessao_antes_id, sessao_depois_id, layout, url_imagem, criado_em


---


## 6. Tecnologia Sugerida
Frontend (App)
Camada
Tecnologia
Framework
Flutter (melhor performance visual) ou React Native
Câmera + Overlays
Biblioteca nativa de câmera com renderização de guias
Slider Antes/Depois
Componente customizado com gesture handler
Armazenamento local
SQLite para cache offline

Backend & Infraestrutura
Camada
Tecnologia
API
Node.js (NestJS) ou Python (FastAPI)
Banco de dados
PostgreSQL
Armazenamento de fotos
AWS S3 ou Google Cloud Storage
Autenticação
JWT + OAuth (Google, Apple)
Notificações
Firebase Cloud Messaging
Assinatura
Stripe ou RevenueCat


---


## 7. Modelo de Negócio
Planos
Plano
Descrição
Gratuito
Até 3 modelos, 10 pacientes, 50 fotos — sem exportação avançada
Pro (mensal/anual)
Ilimitado + exportação PDF + portfólio público + marca d'água
Clínica
Multi-usuários, múltiplos profissionais, painel de gestão, relatórios

Diferenciais Competitivos
- Modelos fotográficos padronizados por procedimento — exclusividade do mercado
- Câmera com overlays de posicionamento por ângulo
- Comparativo livre entre qualquer sessão (não só início/fim)
- Consentimento digital integrado ao fluxo
- Multi-workspace por usuário
- Histórico cronológico completo por paciente


---


## 8. Privacidade & Conformidade
LGPD (Brasil)
- Anonimização opcional do paciente (código no lugar do nome)
- Consentimento digital com data e assinatura
- Exportação dos dados do paciente a qualquer momento
- Política de retenção configurável pelo workspace
- Criptografia das fotos em repouso e em trânsito
- Acesso às fotos via links temporários assinados (nunca URL pública permanente)

Boas Práticas de Segurança
- Autenticação com biometria (Face ID / Touch ID)
- Controle de permissões granular por profissional
- Logs de acesso a registros sensíveis
- Backup automático com retenção configurável


---


## 9. Roadmap Sugerido
Fase
Entregas
MVP (Mês 1–3)
Workspace, Modelos, Pacientes, Casos, Sessões com câmera guiada, Comparativo básico
v1.1 (Mês 4–5)
Consentimento digital, Exportação PDF, Portfólio público, Marca d'água
v1.2 (Mês 6–7)
Multi-usuário no workspace, Permissões, Pré-agendamento de sessões
v2.0 (Mês 8–10)
Comparativo múltiplo (4 momentos), Relatórios do workspace, Acesso do paciente
Futuro
Integração com Google Calendar, Prontuários eletrônicos, IA para sugestão de ângulos


---


## 10. Próximos Passos
- Validação com profissionais: entrevistar 10 potenciais usuários sobre o fluxo atual deles
- Prototipar as telas principais no Figma antes de codar
- Definir stack definitiva (Flutter vs React Native)
- Configurar repositório, ambiente de desenvolvimento e CI/CD
- Desenvolver o MVP com foco nas funcionalidades core
- Beta fechado com 5 clínicas parceiras para validação


— Fim do Documento —
