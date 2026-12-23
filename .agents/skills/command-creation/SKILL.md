---
name: command-creation
description: Use ao criar, alterar ou revisar comandos de texto do bot Jarvis no WhatsApp. Define a sintaxe !COMANDO ARGS, convenções de argumentos, respostas, autorização, fluxo OpenSpec e critérios de implementação e teste.
---

# Criação de comandos

## Quando usar

Use esta skill ao propor, especificar, implementar ou revisar qualquer comando do bot Jarvis.

## Sintaxe canônica

- Todo comando usa o formato `!COMANDO ARGS`, por exemplo: `!despesa 20 23/12 açaí`.
- A mensagem só é reconhecida como comando se começar com `!` após remover espaços nas extremidades.
- O nome do comando é o primeiro token após `!`: minúsculo, sem acentos e sem espaços.
- O primeiro espaço separa o nome do comando dos argumentos; os argumentos são separados por espaços.
- Se o último argumento for texto livre (como descrição), ele deve consumir o restante da mensagem, preservando acentos e espaços internos.
- Um comando não suportado deve receber uma resposta informando que não foi reconhecido, sem alterar dados.

## Convenções de argumentos

- **Valores monetários:** número positivo, inteiro ou decimal com `.` ou `,`, com até duas casas decimais e sem separador de milhar. Normalize antes de persistir; nunca use ponto flutuante para armazenar.
- **Datas:** `DD/MM` ou `DD/MM/AAAA`, validando se é uma data de calendário válida. Quando o ano for omitido, use o ano corrente no fuso `BOT_TIMEZONE` configurado para o bot.
- **Descrição:** texto não vazio, preservando acentos e espaços internos.
- Regras específicas de cada comando devem prevalecer sobre estas convenções e estar registradas na especificação da mudança.

## Comportamento obrigatório

- Por padrão, processar comandos somente quando enviados pelo usuário autorizado (`OWNER_WHATSAPP_ID`) na conversa dele consigo mesmo, ignorando silenciosamente outros remetentes. Um comando específico pode optar explicitamente por aceitar outros remetentes ou escopos de conversa, desde que essa política de acesso esteja definida na especificação do comando.
- Validar todos os argumentos antes de qualquer efeito colateral. Comando inválido deve responder com erro e não persistir nada.
- Comando válido deve responder confirmando a operação realizada.
- Falha de persistência deve retornar erro genérico ao usuário e nunca confirmar sucesso.
- Respostas devem ser claras, curtas, em português e sem expor detalhes internos, credenciais ou stack traces.
- Handlers de comando não devem acessar o transporte do WhatsApp diretamente; separe transporte, roteamento/validação, regras de domínio e persistência.
- Não crie abstrações genéricas antes de existir uma necessidade concreta.

## Fluxo de trabalho

1. Funcionalidades e comandos relevantes devem passar pelo fluxo OpenSpec: proposta, especificação, planejamento/tarefas, implementação e arquivamento.
2. A especificação da mudança deve declarar nome do comando, ordem e formato dos argumentos, política de acesso/remetentes permitidos (por padrão somente o dono na conversa consigo mesmo), validações, respostas de sucesso/erro e efeitos persistentes.
3. Antes de implementar, leia o design e o código existentes e siga os padrões atuais do projeto.
4. Implemente o comando no registro de comandos, com validação, handler e acesso à persistência quando necessário.
5. Adicione ou atualize testes para parsing, comando válido, argumentos inválidos, remetentes não permitidos pela política de acesso do comando e falha de persistência quando aplicável.
6. Execute a verificação definida nas tarefas da mudança antes de considerar o comando concluído.
