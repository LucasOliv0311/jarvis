# Spec Delta

## ADDED Requirements

### Requirement: Listagem de comandos pela ajuda
O bot SHALL responder à forma `!ajuda` com a lista dos comandos disponíveis e uma breve descrição de cada comando.

#### Scenario: Ajuda geral
- **WHEN** o usuário autorizado envia `!ajuda`
- **THEN** o bot responde uma lista com os comandos disponíveis e suas descrições

### Requirement: Detalhes de um comando pela ajuda
O bot SHALL responder à forma `!ajuda <comando>` com a sintaxe completa, os argumentos esperados e uma breve descrição do comando solicitado, sem exigir a marca `!` no argumento.

#### Scenario: Detalhes de despesa
- **WHEN** o usuário autorizado envia `!ajuda despesa`
- **THEN** o bot responde `!despesa <valor> <data> <descrição>` e a descrição do comando

#### Scenario: Detalhes normalizados
- **WHEN** o usuário autorizado envia o nome do comando em maiúsculas ou com acentos
- **THEN** o bot normaliza o nome e responde os detalhes quando corresponder a um comando disponível

### Requirement: Validação da ajuda
O bot SHALL rejeitar nomes de comando desconhecidos e argumentos extras sem consultar persistência ou alterar dados.

#### Scenario: Comando desconhecido
- **WHEN** o usuário autorizado envia `!ajuda inexistente`
- **THEN** o bot informa que o comando não foi encontrado

#### Scenario: Argumentos extras
- **WHEN** o usuário autorizado envia mais de um argumento em `!ajuda`
- **THEN** o bot informa que a sintaxe é `!ajuda [comando]`

### Requirement: Acesso ao comando ajuda
O comando `!ajuda` SHALL seguir a política padrão owner-only na conversa consigo mesmo.

#### Scenario: Ajuda enviada pelo dono
- **WHEN** o usuário autorizado envia `!ajuda` na conversa consigo mesmo
- **THEN** o bot processa e responde

#### Scenario: Ajuda enviada por terceiro ou fora da conversa própria
- **WHEN** outra pessoa ou uma conversa diferente envia `!ajuda`
- **THEN** o bot não responde e não altera dados
