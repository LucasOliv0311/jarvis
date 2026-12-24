# financial-records Specification

## Purpose

Define o registro de despesas e ganhos financeiros via comandos de WhatsApp e a persistência durável desses registros em PostgreSQL.

## Requirements

### Requirement: Registro de despesa
O bot SHALL registrar uma despesa quando receber um comando de registro de despesa válido conforme a sintaxe definida pela skill de comandos, armazenando tipo, valor, data e descrição. O valor MUST ser numérico e positivo, a data MUST representar uma data de calendário válida e a descrição MUST conter ao menos uma palavra.

#### Scenario: Despesa válida
- **WHEN** o usuário autorizado envia um comando de despesa válido com valor, data e descrição
- **THEN** o bot registra uma despesa com os dados informados e responde confirmando o registro

#### Scenario: Despesa com valor decimal
- **WHEN** o usuário autorizado envia um comando de despesa válido com valor decimal
- **THEN** o bot registra a despesa com o valor decimal exato e a descrição informada

### Requirement: Registro de ganho
O bot SHALL registrar um ganho quando receber um comando de registro de ganho válido conforme a sintaxe definida pela skill de comandos, usando as mesmas regras de valor, data e descrição do registro de despesas.

#### Scenario: Ganho válido
- **WHEN** o usuário autorizado envia um comando de ganho válido com valor, data e descrição
- **THEN** o bot registra um ganho com os dados informados e responde confirmando o registro

### Requirement: Validação de argumentos financeiros
O bot SHALL rejeitar comandos financeiros com argumentos ausentes ou inválidos, incluindo valor não numérico, zero ou negativo, data inválida e descrição vazia. Em caso de rejeição, o bot MUST responder com erro e MUST NOT persistir nenhum registro.

#### Scenario: Valor inválido
- **WHEN** o usuário autorizado envia um comando financeiro com valor não numérico, zero ou negativo
- **THEN** o bot responde com erro e nenhum registro é criado

#### Scenario: Descrição ausente
- **WHEN** o usuário autorizado envia um comando financeiro sem descrição
- **THEN** o bot responde com erro e nenhum registro é criado

#### Scenario: Data inválida
- **WHEN** o usuário autorizado envia um comando financeiro com data de calendário inválida
- **THEN** o bot responde com erro e nenhum registro é criado

### Requirement: Persistência em PostgreSQL
Registros financeiros criados com sucesso SHALL ser persistidos em PostgreSQL com tipo, valor, data, descrição e um identificador único. Despesas e ganhos MUST permanecer distinguíveis e os registros MUST sobreviver a reinicializações do bot.

#### Scenario: Persistência entre reinicializações
- **WHEN** um registro é criado com sucesso e o bot é reiniciado
- **THEN** o registro continua armazenado com o mesmo tipo, valor, data e descrição

#### Scenario: Distinção entre despesa e ganho
- **WHEN** uma despesa e um ganho são registrados
- **THEN** os dois registros permanecem armazenados separadamente com seus respectivos tipos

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
