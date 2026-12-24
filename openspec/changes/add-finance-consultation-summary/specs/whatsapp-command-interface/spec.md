# Spec Delta

## ADDED Requirements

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
