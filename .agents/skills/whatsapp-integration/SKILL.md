---
name: whatsapp-integration
description: Use ao integrar, alterar ou revisar o canal WhatsApp do bot Jarvis com whatsapp-web.js. Cobre sessão local, autenticação por QR, conversa consigo mesmo, políticas de acesso por comando, respostas, segurança de sessão e testes do transporte.
---

# Integração com WhatsApp

## Quando usar

Use esta skill ao propor, especificar, implementar ou revisar qualquer mudança em `src/whatsapp`, configuração de sessão, recepção/envio de mensagens ou políticas de autorização do canal WhatsApp.

## Princípios do canal

- O bot usa a conta pessoal do usuário em `whatsapp-web.js`, sem conta exclusiva, na conversa do usuário consigo mesmo.
- Toda dependência de `whatsapp-web.js` fica isolada em `src/whatsapp`; domínio, comandos e persistência não devem importar a biblioteca diretamente.
- O transporte recebe mensagens, aplica a política de acesso, delega ao roteamento de comandos e envia respostas. Regras de negócio e acesso ao banco não pertencem ao transporte.
- Identifique a conversa consigo mesmo e o remetente usando os identificadores da conta autenticada e `OWNER_WHATSAPP_ID`, não nomes exibidos.

## Política de acesso

- Por padrão, somente o usuário autorizado (`OWNER_WHATSAPP_ID`) na conversa consigo mesmo pode acionar comandos.
- Mensagens de outros remetentes ou de conversas não permitidas devem ser ignoradas silenciosamente: sem resposta, sem efeitos colaterais e sem logs com conteúdo sensível.
- Um comando específico pode aceitar outros remetentes ou escopos de conversa somente quando a especificação da mudança declarar essa política explicitamente.
- Para comandos com política própria, identifique o comando antes de decidir a autorização final, sem executar validação de domínio ou handler antes da decisão.
- Se `OWNER_WHATSAPP_ID` estiver ausente, inválido ou não corresponder à conta autenticada, falhe fechado: não processe comandos.

## Sessão e operação

- Persista a sessão localmente usando `LocalAuth` ou mecanismo equivalente; exiba QR no terminal somente quando não houver sessão válida.
- Nunca versionar `.env`, QR codes, credenciais ou arquivos de sessão. Confirme que esses caminhos permanecem fora do Git.
- Trate desconexão com reconexão controlada e logs claros, evitando loops agressivos.
- Não registre em log o conteúdo de mensagens financeiras, credenciais ou dados de sessão.
- Falhas de domínio ou persistência devem virar resposta genérica de erro ao usuário; detalhes ficam apenas no log do servidor.

## Verificação

- Adicione testes unitários para autorização: dono na conversa própria aceito; outro remetente ignorado; outra conversa ignorada; política explícita por comando respeitada; remetente não permitido não aciona domínio nem persistência.
- Testes automatizados não devem depender de uma sessão real do WhatsApp; isole o cliente atrás de uma fronteira substituível em teste ou teste o filtro/roteamento separadamente.
- Verificação manual: autenticar por QR uma vez, confirmar que a sessão é reutilizada após reinício, enviar um comando na conversa consigo mesmo e confirmar resposta e efeito esperados.
- Antes de concluir, confirme que arquivos de sessão e `.env` não aparecem em `git status`.
