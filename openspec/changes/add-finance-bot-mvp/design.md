# Design

## Context

Ver `proposal.md` para motivação e escopo. O repositório é greenfield e contém apenas documentação, `AGENTS.md` e a estrutura OpenSpec. A primeira versão precisa de um processo Node.js simples que conecte `whatsapp-web.js` a um PostgreSQL, sem introduzir framework web, ORM ou camadas genéricas.

## Goals / Non-Goals

**Goals:**
- Executar localmente um bot em JavaScript (Node.js) usando `whatsapp-web.js` e `pg`.
- Isolar transporte do WhatsApp, roteamento de comandos, regras financeiras e persistência em módulos pequenos.
- Permitir adicionar novos comandos e capacidades sem reescrever o fluxo existente.
- Ter validação e testes automatizados para parsing, regras e persistência.

**Non-Goals:**
- Definir hospedagem, containerização ou deploy em produção nesta mudança.
- Criar filas, workers, cache, ORM ou camadas de abstração genérica sem uso concreto.
- Implementar consultas, lembretes, mensagens periódicas, envio a terceiros ou integrações externas.

## Decisions

### Runtime e estrutura modular
- Usar Node.js com JavaScript (ES modules) e `npm`.
- Organizar o código por responsabilidade, sem excesso de camadas:
  - `src/config`: leitura e validação de variáveis de ambiente.
  - `src/whatsapp`: conexão `whatsapp-web.js`, autenticação da sessão e filtro de mensagens autorizadas.
  - `src/commands`: parser de comandos de texto, registro de comandos e formato de respostas, seguindo a sintaxe definida pela skill de comandos do projeto.
  - `src/finance`: validação e normalização de despesas/ganhos.
  - `src/db`: pool PostgreSQL, runner de migrações e acesso aos registros financeiros.
  - `src/index.js`: composição das dependências e inicialização do processo.
- Alternativa considerada: um único arquivo ou arquitetura em camadas genéricas. O primeiro dificulta evolução; a segunda adiciona complexidade sem necessidade atual.

### Roteamento de comandos
- Reconhecer mensagens de comando, separar nome e argumentos e seguir a sintaxe definida pela skill de comandos do projeto.
- Mapear comandos financeiros suportados em um registro simples de handlers.
- Centralizar respostas de sucesso/erro na camada de comandos; regras financeiras não devem montar mensagens do WhatsApp.
- Alternativa considerada: interpretação de linguagem natural ou IA. Adiada por não ser necessária e aumentar custo, imprevisibilidade e complexidade.

### Autorização e conversa própria
- Validar na borda do WhatsApp que a mensagem foi enviada pelo usuário autorizado e está na conversa do usuário consigo mesmo antes de chamar o parser.
- Identificar o dono via variável de ambiente `OWNER_WHATSAPP_ID`; em caso de ausência ou configuração inválida, falhar fechado (não processar comandos).
- Ignorar silenciosamente mensagens de outros remetentes.
- Alternativa considerada: aceitar qualquer mensagem e decidir autorização dentro dos handlers. Validar cedo evita efeitos colaterais e prepara futura autorização de terceiros por comando.

### Persistência e esquema
- Usar `pg` com consultas parametrizadas e SQL explícito, sem ORM.
- Criar migrações SQL versionadas em `db/migrations` e um script `npm run db:migrate` com controle de versões aplicadas.
- Tabela inicial `financial_records`:
  - `id` UUID gerado pelo PostgreSQL;
  - `type` com restrição para `expense` ou `income`;
  - `amount` `NUMERIC(14,2)` com restrição `> 0`;
  - `occurred_on` `DATE`;
  - `description` `TEXT` não vazio;
  - `created_at` `TIMESTAMPTZ` com valor padrão atual.
- Armazenar valores monetários como `NUMERIC`, não como ponto flutuante. A representação aceita na entrada e sua normalização pertencem à skill de comandos.
- A conversão da data recebida para data de calendário usa o fuso configurado (`BOT_TIMEZONE`, com padrão do sistema) quando a entrada não incluir o ano; formatos de entrada pertencem à skill de comandos. Datas inválidas são rejeitadas antes da persistência.
- Alternativa considerada: SQLite ou arquivo local. PostgreSQL foi definido pelo usuário e atende melhor à evolução do projeto.
- Alternativa considerada: ORM. Adiado; para um único agregado, SQL parametrizado é menor e mais previsível.

### Configuração e sessão do WhatsApp
- Fornecer `.env.example` com configurações de PostgreSQL, `OWNER_WHATSAPP_ID`, `BOT_TIMEZONE` e opções de autenticação do `whatsapp-web.js`.
- Usar sessão persistida localmente (por exemplo, `LocalAuth`) e ignorar no Git tanto artefatos de sessão quanto `.env`.
- Não versionar credenciais, QR code ou dados de sessão.
- Exibir o QR de login no terminal quando não houver sessão válida e registrar logs de inicialização/erros sem conteúdo financeiro sensível.

### Falhas e respostas
- Se a validação falhar, responder com erro e não chamar a persistência.
- Se a persistência falhar, responder erro genérico ao usuário e registrar detalhes no log do servidor.
- Respostas de sucesso confirmam o registro criado; não há retorno de dados de terceiros.

### Testes e verificação
- Usar `node:test` para testes unitários de parser, validação financeira e roteamento.
- Cobrir persistência e fluxo de comando com testes de integração contra PostgreSQL de teste configurado por variáveis de ambiente ou `DATABASE_URL`.
- Evitar framework de testes pesado nesta fase.

## Risks / Trade-offs

- **Instabilidade do `whatsapp-web.js` e mudanças do WhatsApp Web** → isolar toda dependência em `src/whatsapp`; manter versão registrada e validar o fluxo manualmente após atualizações.
- **Risco de bloqueio/limitação da conta pessoal pelo uso de automação** → usar apenas na conversa pessoal, sem disparos em massa, e manter o bot simples.
- **Sessão ou segredo commitado por engano** → `.gitignore` para `.env` e pasta de sessão, além de `.env.example` sem segredos.
- **Erro de configuração de autorização** → falhar fechado quando `OWNER_WHATSAPP_ID` não estiver configurado ou não corresponder à conta autenticada.
- **Fuso horário afetar o ano de datas sem ano** → configurar `BOT_TIMEZONE` explicitamente e testar viradas de ano.
- **Falha do PostgreSQL durante um comando** → não confirmar sucesso; responder erro genérico e manter logs no servidor.
- **Crescimento do projeto com abstrações prematuras** → criar apenas módulos e contratos exigidos pelas funcionalidades atuais; extrair novas interfaces quando houver necessidade concreta.

## Migration Plan

1. Criar o projeto Node.js, configuração de ambiente e `.gitignore`.
2. Aplicar a migração inicial do PostgreSQL.
3. Autenticar a sessão do WhatsApp na conta pessoal e executar um teste manual na conversa consigo mesmo.
4. Se for necessário reverter, parar o processo, remover o código da mudança e descartar a tabela criada em ambiente de desenvolvimento.
