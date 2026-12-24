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
