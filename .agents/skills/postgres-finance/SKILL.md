---
name: postgres-finance
description: Use ao modelar, migrar, consultar ou revisar a persistência PostgreSQL do Jarvis, especialmente registros financeiros. Define migrações versionadas, valores monetários com NUMERIC, datas/fuso, `pg` parametrizado, tratamento de erros e testes de integração.
---

# Persistência PostgreSQL e financeira

## Quando usar

Use esta skill ao propor, especificar, implementar ou revisar esquema, migrações, consultas, configuração do pool PostgreSQL ou persistência de registros financeiros.

## Regras de modelagem

- Use PostgreSQL com o driver `pg` e SQL explícito. Não introduza ORM sem necessidade concreta aprovada em mudança OpenSpec.
- Toda consulta com valores deve usar parâmetros (`$1`, `$2`, ...); nunca interpole entrada do usuário em SQL.
- Registros financeiros devem preservar tipo (`expense` ou `income`), valor, data, descrição e identificador único.
- Armazene dinheiro como `NUMERIC` (por exemplo, `NUMERIC(14,2)`), nunca como ponto flutuante. Normalize o valor antes de persistir e rejeite valores zero, negativos ou inválidos.
- Armazene datas financeiras como `DATE`, valide datas de calendário antes da persistência e use `BOT_TIMEZONE` ao interpretar entradas sem ano.
- Restrições importantes devem existir também no banco quando fizer sentido: tipo permitido, valor maior que zero e descrição não vazia.
- Não adicione campos ou tabelas antecipando funcionalidades ainda não especificadas.

## Migrações

- Migrações SQL versionadas ficam em `db/migrations` e são aplicadas por `npm run db:migrate` com registro das versões aplicadas.
- Nunca edite uma migração já aplicada; crie uma nova migração para alterações de esquema.
- Cada migração deve ser transacional quando o PostgreSQL permitir e segura para reexecução pelo controle de versões.
- Mudanças de comportamento ou esquema relevantes devem estar cobertas por proposta/especificação/design/tarefas OpenSpec antes da implementação.

## Configuração e erros

- Carregue credenciais de ambiente e nunca registre senhas, strings de conexão completas ou dados sensíveis.
- Não confirme sucesso ao usuário se a persistência falhar; responda erro genérico e registre detalhes no servidor.
- Comandos inválidos não devem abrir efeito parcial: valide antes de inserir.
- Mantenha a configuração do pool e o acesso a dados em `src/db`; regras financeiras ficam em `src/finance` e não dependem de detalhes do transporte WhatsApp.

## Verificação

- Testes de integração devem usar um banco PostgreSQL de teste dedicado, nunca um banco de produção, e limpar os dados criados.
- Cubra: aplicação da migração, reexecução sem reaplicar migrações, inserção de despesa e ganho, restrições/valores inválidos, distinção por tipo e recuperação após nova conexão/reinício.
- Execute `npm run db:migrate` no banco de teste e `npm test` antes de concluir a tarefa.
- Documente novos pré-requisitos ou comandos de banco no `README.md` quando a mudança introduzir configuração nova.
