# Spec Delta

## ADDED Requirements

### Requirement: Consulta de resumo mensal
O bot SHALL calcular os totais mensais de ganhos, despesas e saldo líquido com base em registros cuja data de ocorrência pertença ao mês consultado.

#### Scenario: Resumo do mês atual
- **WHEN** o usuário autorizado envia `!resumo` sem período ou filtro
- **THEN** o bot responde os totais de ganhos, despesas e saldo do mês atual no fuso configurado

#### Scenario: Resumo de mês informado
- **WHEN** o usuário autorizado envia `!resumo MM/AAAA`
- **THEN** o bot responde os totais de ganhos, despesas e saldo do período informado

#### Scenario: Nenhum registro no período
- **WHEN** não existem registros no mês consultado
- **THEN** o bot responde ganhos, despesas e saldo como R$ 0,00

### Requirement: Filtro opcional do resumo
O bot SHALL permitir filtrar o resumo mensal pelo segundo argumento em minúsculo `ganho`, `despesa` ou `saldo` e SHALL retornar somente o total solicitado.

#### Scenario: Filtro de ganho
- **WHEN** o usuário autorizado envia `!resumo MM/AAAA ganho`
- **THEN** o bot responde somente o total de ganhos do período

#### Scenario: Filtro de despesa
- **WHEN** o usuário autorizado envia `!resumo MM/AAAA despesa`
- **THEN** o bot responde somente o total de despesas do período

#### Scenario: Filtro de saldo
- **WHEN** o usuário autorizado envia `!resumo MM/AAAA saldo`
- **THEN** o bot responde somente o saldo líquido do período

#### Scenario: Filtro no mês atual
- **WHEN** o usuário autorizado envia `!resumo ganho`, `!resumo despesa` ou `!resumo saldo`
- **THEN** o bot aplica o filtro ao mês atual

### Requirement: Validação da consulta mensal
O bot SHALL rejeitar período inválido ou filtro diferente de `ganho`, `despesa` e `saldo`, sem consultar ou alterar registros financeiros.

#### Scenario: Período inválido
- **WHEN** o usuário autorizado informa período fora de `MM/AAAA` ou mês inexistente
- **THEN** o bot responde que o período é inválido

#### Scenario: Filtro inválido
- **WHEN** o usuário autorizado informa um filtro que não seja `ganho`, `despesa` ou `saldo`
- **THEN** o bot responde que o filtro é inválido

### Requirement: Resposta financeira do resumo
O bot SHALL apresentar o nome completo do mês e o ano no cabeçalho da resposta e SHALL formatar todos os valores monetários com duas casas decimais em reais.

#### Scenario: Resposta completa
- **WHEN** o usuário autorizado solicita um resumo sem filtro
- **THEN** o bot responde com cabeçalho `Resumo de <mês>/<AAAA>:` e linhas de ganhos, despesas e saldo

#### Scenario: Resposta filtrada
- **WHEN** o usuário autorizado solicita um resumo com filtro válido
- **THEN** o bot responde com o cabeçalho do período e uma única linha contendo o filtro solicitado
