# Design

## Context

Ver `proposal.md` para motivação e escopo. O projeto já persiste despesas e ganhos em PostgreSQL e possui registro modular de comandos, respostas centralizadas e fuso configurado.

A consulta será adicionada sem mudança de schema: os dados necessários já existem em `financial_records`.

## Goals / Non-Goals

**Goals:**
- Consultar totais mensais de ganhos, despesas e saldo líquido.
- Permitir período opcional `MM/AAAA` e filtro opcional `ganho`, `despesa` ou `saldo`.
- Usar o fuso configurado para resolver o mês atual.
- Retornar respostas em português, com nomes de meses e valores em reais.

**Non-Goals:**
- Intervalos entre dois meses.
- Filtros por descrição ou identificador.
- Categorias, relatórios, exportação ou gráficos.
- Paginação ou cache de consultas.
- Alteração ou exclusão de registros.

## Decisions

- A consulta do banco será feita por SQL agregado parametrizado, selecionando apenas registros cuja `occurred_on` esteja dentro de um intervalo mensal inclusivo.
- O período padrão será o mês atual calculado no `BOT_TIMEZONE`.
- `MM/AAAA` será validado antes da consulta; mês fora de 1-12 ou ano inválido será rejeitado.
- O segundo argumento será normalizado para minúsculo e aceitará apenas `ganho`, `despesa` ou `saldo`.
- O módulo financeiro terá uma operação única que retorna `income`, `expense` e `balance` em strings decimais normalizadas.
- O comando `resumo` manterá a lógica de argumentos e formatação separada da persistência; a resposta será centralizada em `src/commands/responses.js`.
- A consulta será registrada na fábrica de comandos existente, reutilizando o pool PostgreSQL já criado.
- Sem registros no período, os três totais serão retornados como `0.00` e formatados como `R$ 0,00`.

### Alternativas consideradas

- Buscar todos os registros e agregar em JavaScript: rejeitada pela menor eficiência e pelo custo maior de transferência.
- Criar três comandos separados: rejeitada porque o usuário pediu um único comando com filtro opcional.
- Suportar intervalos nesta mudança: adiado, pois não foi definida uma sintaxe ou semântica de resposta estável.

## Risks / Trade-offs

- [Consulta mensal incorreta por fuso] → obter limites do mês no `BOT_TIMEZONE` e usar comparação de datas no PostgreSQL.
- [Formato decimal perdido] → usar `NUMERIC` no banco e strings decimais nas respostas, sem ponto flutuante.
- [Argumentos ambíguos] → distinguir explicitamente período (`MM/AAAA`) e filtro (`ganho|despesa|saldo`) antes da consulta.
- [Falha do banco] → retornar erro genérico ao usuário e registrar detalhes no log, sem confirmar sucesso.

## Migration Plan

1. Implementar consulta agregada no módulo PostgreSQL.
2. Implementar parsing e validação do comando `resumo`.
3. Registrar o comando no registry financeiro.
4. Adicionar testes unitários e de integração.
5. Documentar exemplos no README.
6. Executar testes, validação OpenSpec e smoke manual na conversa consigo mesmo.

Não há migração de banco nem rollback de dados nesta mudança.
