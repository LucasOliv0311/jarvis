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
