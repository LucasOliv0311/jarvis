# whatsapp-command-interface Specification

## Purpose

Define como o dono da conta envia comandos de texto na conversa do WhatsApp consigo mesmo e como o bot reconhece, restringe e responde a esses comandos, conforme a sintaxe definida pela skill de comandos do projeto.

## Requirements

### Requirement: Operação na conversa do próprio usuário
O bot SHALL operar usando a conta pessoal de WhatsApp do usuário, na conversa do usuário consigo mesmo, sem exigir uma conta exclusiva para o bot.

#### Scenario: Comando enviado para si mesmo
- **WHEN** o usuário autorizado envia uma mensagem de comando na conversa consigo mesmo
- **THEN** o bot processa a mensagem e responde na mesma conversa

### Requirement: Processamento restrito ao usuário autorizado
O bot SHALL processar comandos somente quando a mensagem for enviada pelo usuário autorizado. Mensagens e comandos enviados por outras pessoas SHALL ser ignorados, sem resposta e sem alteração de dados.

#### Scenario: Comando de outro remetente
- **WHEN** outra pessoa envia um comando financeiro
- **THEN** o bot não responde e nenhum registro é criado

### Requirement: Reconhecimento de comandos
O bot SHALL distinguir mensagens de comando de mensagens comuns e separar o nome do comando de seus argumentos para encaminhamento ao fluxo correspondente, conforme a sintaxe definida pela skill de comandos do projeto.

#### Scenario: Comando com argumentos
- **WHEN** o usuário autorizado envia um comando reconhecido com argumentos
- **THEN** o bot encaminha o comando e seus argumentos ao fluxo correspondente

### Requirement: Comando desconhecido
Quando o usuário autorizado enviar um comando não suportado, o bot SHALL responder informando que o comando não foi reconhecido, sem alterar dados.

#### Scenario: Comando não reconhecido
- **WHEN** o usuário autorizado envia um comando não suportado
- **THEN** o bot responde que o comando não foi reconhecido e nenhum registro é criado

### Requirement: Resposta de sucesso ou erro
Para cada comando reconhecido, o bot SHALL enviar uma resposta na mesma conversa indicando sucesso ou explicando o motivo da falha. Comandos inválidos MUST NOT produzir efeitos persistidos.

#### Scenario: Resposta após comando válido
- **WHEN** o usuário autorizado envia um comando válido
- **THEN** o bot responde confirmando o resultado da operação

#### Scenario: Resposta após comando inválido
- **WHEN** o usuário autorizado envia um comando reconhecido com argumentos inválidos
- **THEN** o bot responde com uma mensagem de erro e não cria registro

### Requirement: Comando de resumo financeiro
O bot SHALL reconhecer o comando `resumo`, na sintaxe `!resumo [MM/AAAA] [ganho|despesa|saldo]`, na conversa do usuário consigo mesmo.

#### Scenario: Resumo sem argumentos
- **WHEN** o usuário autorizado envia `!resumo`
- **THEN** o bot consulta todos os totais do mês atual e responde na mesma conversa

#### Scenario: Resumo mensal com período
- **WHEN** o usuário autorizado envia `!resumo 12/2026`
- **THEN** o bot consulta todos os totais de dezembro de 2026 e responde na mesma conversa

#### Scenario: Resumo mensal com período e filtro
- **WHEN** o usuário autorizado envia `!resumo 12/2026 ganho`
- **THEN** o bot consulta somente o total de ganhos de dezembro de 2026

### Requirement: Argumentos opcionais do resumo
O bot SHALL tratar o período e o filtro como argumentos opcionais independentes e SHALL considerar o mês atual quando o período é omitido.

#### Scenario: Somente filtro sem período
- **WHEN** o usuário autorizado envia `!resumo despesa`
- **THEN** o bot aplica o filtro `despesa` ao mês atual

#### Scenario: Argumentos extras
- **WHEN** o usuário autorizado envia mais argumentos que os suportados pela sintaxe
- **THEN** o bot responde erro sem consultar registros

### Requirement: Acesso ao comando de resumo
O comando `!resumo` SHALL seguir a política padrão do bot: somente o dono na conversa consigo mesmo.

#### Scenario: Resumo enviado pelo dono
- **WHEN** o usuário autorizado envia `!resumo` na conversa consigo mesmo
- **THEN** o bot processa e responde

#### Scenario: Resumo enviado por terceiro ou fora da conversa própria
- **WHEN** outra pessoa ou uma conversa diferente envia `!resumo`
- **THEN** o bot não responde e não altera dados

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
