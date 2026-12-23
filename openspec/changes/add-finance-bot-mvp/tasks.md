# Tasks

## 1. Estrutura do projeto

- [ ] 1.1 Inicializar `package.json` com Node.js, ES modules, scripts de execução/migração/teste e a estrutura modular definida no design; verificar com `npm test` e `npm start` que os scripts são reconhecidos.
- [ ] 1.2 Adicionar as dependências `whatsapp-web.js`, `pg` e o suporte necessário para exibir o QR no terminal; verificar que `npm install` conclui sem erros.
- [ ] 1.3 Criar `.env.example` com PostgreSQL, `OWNER_WHATSAPP_ID`, `BOT_TIMEZONE` e configuração da sessão, além de `.gitignore` para `.env` e dados de sessão; verificar que `.env` e a pasta de sessão não aparecem em `git status`.

## 2. Persistência em PostgreSQL

- [ ] 2.1 Criar a migração SQL inicial da tabela `financial_records` com `id`, `type`, `amount`, `occurred_on`, `description` e `created_at`, incluindo restrições de tipo, valor positivo e descrição não vazia; verificar a aplicação em banco de teste com `npm run db:migrate`.
- [ ] 2.2 Implementar o runner de migrações versionadas e verificar que reexecutar `npm run db:migrate` não reaplica migrações já registradas.
- [ ] 2.3 Implementar configuração do pool PostgreSQL e a operação de inserção/leitura de registros financeiros com consultas parametrizadas; verificar com teste de integração que despesa e ganho são persistidos, distinguíveis e recuperados após nova conexão.
- [ ] 2.4 Documentar no `README.md` as variáveis de banco e o comando de migração; verificar que os comandos documentados executam como descrito em um ambiente PostgreSQL de teste.

## 3. Comandos e regras financeiras

- [ ] 3.1 Implementar o parser de comandos de texto conforme a sintaxe definida pela skill de comandos do projeto, incluindo reconhecimento de comandos financeiros e comando desconhecido; verificar com testes unitários comandos com e sem argumentos, descrição com múltiplas palavras e entradas vazias.
- [ ] 3.2 Implementar validação e normalização financeira conforme os argumentos definidos pela skill de comandos, garantindo valor positivo, data de calendário válida com uso de `BOT_TIMEZONE` quando aplicável e descrição não vazia; verificar com testes unitários casos válidos, valores zero/negativos/não numéricos, datas inválidas, descrição ausente e virada de ano.
- [ ] 3.3 Implementar os handlers de despesa e ganho conectados à persistência e respostas de sucesso/erro; verificar com testes unitários e de integração que comandos válidos criam registros, inválidos não persistem e falhas do banco retornam erro sem confirmar sucesso.
- [ ] 3.4 Implementar respostas padronizadas de sucesso, erro de validação e comando desconhecido; verificar com testes unitários que cada cenário retorna a resposta esperada.

## 4. Integração com WhatsApp

- [ ] 4.1 Implementar carregamento e validação da configuração, incluindo falha fechada quando `OWNER_WHATSAPP_ID` estiver ausente ou inválido; verificar com testes unitários de configuração válida e inválida.
- [ ] 4.2 Implementar o cliente `whatsapp-web.js` com sessão persistente local, exibição de QR quando necessário e registro do listener de mensagens; verificar que o processo inicia, gera sessão local e não versiona os arquivos de sessão.
- [ ] 4.3 Implementar o filtro de autorização e conversa própria antes do parser, ignorando silenciosamente mensagens de outros remetentes; verificar com testes unitários para comandos do dono, mensagens de terceiros e mensagens fora da conversa consigo mesmo.
- [ ] 4.4 Conectar inicialização do PostgreSQL, migrações, cliente WhatsApp, roteamento de comandos e encerramento gracioso em `src/index.js`; verificar com `npm start` em ambiente de teste que o bot inicializa e processa um comando simulado.
- [ ] 4.5 Documentar no `README.md` o fluxo de autenticação por QR, execução local e pré-requisitos; verificar que um novo ambiente consegue seguir as instruções até o bot ficar pronto.

## 5. Verificação de integração

- [ ] 5.1 Executar `npm test` e verificar que todos os testes unitários e de integração passam.
- [ ] 5.2 Executar o bot autenticado na conta pessoal e verificar na conversa consigo mesmo: registro válido de despesa e ganho, erro para comando inválido, resposta para comando desconhecido, silêncio para mensagem de outro remetente e persistência após reinício.
- [ ] 5.3 Executar `openspec validate add-finance-bot-mvp --strict` e verificar que a mudança é válida sem erros ou avisos.

## Workflow follow-up

- Arquivar a mudança após revisão e implementação aprovadas.
- Sincronizar as capacidades novas com `openspec/specs/` no arquivamento e verificar o resultado arquivado.
