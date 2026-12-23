# Tasks

## 1. Esqueleto do projeto

- [x] 1.1 Inicializar `package.json` com Node.js, ES modules, scripts de execução/migração/teste e a estrutura modular definida no design; verificar com `npm test` e `npm start` que os scripts são reconhecidos.
- [x] 1.2 Adicionar as dependências `whatsapp-web.js`, `pg` e o suporte necessário para exibir o QR no terminal; verificar que `npm install` conclui sem erros.
- [x] 1.3 Criar `.env.example` com PostgreSQL, `OWNER_WHATSAPP_ID`, `BOT_TIMEZONE` e configuração da sessão, além de `.gitignore` para `.env` e dados de sessão; verificar que `.env` e a pasta de sessão não aparecem em `git status`.

## 2. Persistência em PostgreSQL

- [x] 2.1 Criar a migração SQL inicial da tabela `financial_records` com `id`, `type`, `amount`, `occurred_on`, `description` e `created_at`, incluindo restrições de tipo, valor positivo e descrição não vazia; verificar a aplicação em banco de teste com `npm run db:migrate`.
- [x] 2.2 Implementar o runner de migrações versionadas e verificar que reexecutar `npm run db:migrate` não reaplica migrações já registradas.
- [x] 2.3 Implementar configuração do pool PostgreSQL e a operação de inserção/leitura de registros financeiros com consultas parametrizadas; verificar com teste de integração que despesa e ganho são persistidos, distinguíveis e recuperados após nova conexão.
- [ ] 2.4 Documentar no `README.md` as variáveis de banco e o comando de migração; verificar que os comandos documentados executam como descrito em um ambiente PostgreSQL de teste.

## 3. Primeiro comando: registro de despesa

- [ ] 3.1 Implementar o parser e o registro de comandos conforme a skill `command-creation`, incluindo o comando de registro de despesa e o tratamento de comando desconhecido; verificar com testes unitários comandos com e sem argumentos, descrição com múltiplas palavras e entradas vazias.
- [ ] 3.2 Implementar validação e normalização dos argumentos do registro de despesa conforme a skill `command-creation`, garantindo valor positivo, data de calendário válida com uso de `BOT_TIMEZONE` quando aplicável e descrição não vazia; verificar com testes unitários casos válidos, valores zero/negativos/não numéricos, datas inválidas, descrição ausente e virada de ano.
- [ ] 3.3 Implementar o handler do comando de registro de despesa conectado à persistência e às respostas de sucesso/erro; verificar com testes unitários e de integração que comandos válidos criam registros, inválidos não persistem e falhas do banco retornam erro sem confirmar sucesso.
- [ ] 3.4 Implementar respostas padronizadas de sucesso, erro de validação e comando desconhecido; verificar com testes unitários que cada cenário retorna a resposta esperada.

## 4. Canal WhatsApp e fluxo do primeiro comando

- [ ] 4.1 Implementar carregamento e validação da configuração, incluindo falha fechada quando `OWNER_WHATSAPP_ID` estiver ausente ou inválido; verificar com testes unitários de configuração válida e inválida.
- [ ] 4.2 Implementar o cliente `whatsapp-web.js` com sessão persistente local, exibição de QR quando necessário e registro do listener de mensagens; verificar que o processo inicia, gera sessão local e não versiona os arquivos de sessão.
- [ ] 4.3 Implementar a política de acesso e o filtro de conversa própria antes da execução dos handlers, aplicando o padrão restrito ao dono e exceções explícitas por comando, e ignorando silenciosamente remetentes não permitidos; verificar com testes unitários para comandos permitidos, mensagens de terceiros e mensagens fora da conversa consigo mesmo.
- [ ] 4.4 Conectar inicialização do PostgreSQL, migrações, cliente WhatsApp, roteamento de comandos e encerramento gracioso em `src/index.js`; verificar com `npm start` em ambiente de teste que o bot inicializa e processa o comando de registro de despesa de ponta a ponta.
- [ ] 4.5 Documentar no `README.md` o fluxo de autenticação por QR, execução local e pré-requisitos; verificar que um novo ambiente consegue seguir as instruções até o bot ficar pronto.

## 5. Segundo comando: registro de ganho

- [ ] 5.1 Implementar o comando de registro de ganho usando os componentes de parsing, validação e persistência já existentes; verificar com testes unitários e de integração que o ganho é registrado, distinguido de despesa e que erros não persistem dados.

## 6. Verificação de integração

- [ ] 6.1 Executar `npm test` e verificar que todos os testes unitários e de integração passam.
- [ ] 6.2 Executar o bot autenticado na conta pessoal e verificar na conversa consigo mesmo: registro válido de despesa e ganho, erro para comando inválido, resposta para comando desconhecido, silêncio para mensagem de outro remetente e persistência após reinício.
- [ ] 6.3 Executar `openspec validate add-finance-bot-mvp --strict` e verificar que a mudança é válida sem erros ou avisos.

## Workflow follow-up

- Arquivar a mudança após revisão e implementação aprovadas.
- Sincronizar as capacidades novas com `openspec/specs/` no arquivamento e verificar o resultado arquivado.
