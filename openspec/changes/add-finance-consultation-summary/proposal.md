# Proposal

## Why

Depois de registrar despesas e ganhos pelo WhatsApp, o usuário precisa consultar rapidamente os totais financeiros do mês sem sair da conversa consigo mesmo.

A mudança adiciona uma consulta mensal simples, com filtro opcional para ganho, despesa ou saldo, tornando os registros já existentes úteis para acompanhamento imediato.

## What Changes

- Adicionar o comando `!resumo` para consultar o mês atual.
- Permitir informar um período opcional no formato `MM/AAAA`.
- Permitir informar um filtro opcional em minúsculo: `ganho`, `despesa` ou `saldo`.
- Retornar todos os totais no mês quando nenhum filtro é informado.
- Retornar somente o total solicitado quando o filtro é informado.
- Identificar o período na resposta pelo nome do mês e pelo ano, não pelo dia.
- Rejeitar períodos e filtros inválidos sem alterar dados.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `financial-records`: amplia a interface financeira com consulta de totais mensais e filtro opcional por tipo de resultado.
- `whatsapp-command-interface`: amplia o roteamento de comandos WhatsApp para reconhecer e responder ao comando `!resumo`.

## Impact

- Nova operação de agregação no módulo de persistência PostgreSQL.
- Novo handler e respostas no registro de comandos financeiros.
- Novos testes unitários e de integração.
- Documentação dos novos argumentos e respostas no `README.md`.
- Fora de escopo: consulta por intervalos de vários meses, categorias, exportação, edição ou exclusão de registros.
