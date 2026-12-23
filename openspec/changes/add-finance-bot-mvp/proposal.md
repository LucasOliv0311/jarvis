# Proposal

## Why

O projeto é um experimento pessoal de bot de WhatsApp que busca evoluir um assistente próprio de forma incremental, começando por uma necessidade concreta: registrar despesas e ganhos rapidamente sem sair da conversa do WhatsApp. A primeira versão precisa validar o canal de comandos, a persistência financeira e uma base modular e simples, sem antecipar complexidade para funcionalidades futuras.

## What Changes

- Criar um bot em JavaScript usando `whatsapp-web.js`, executado na conta pessoal do usuário e utilizado na conversa do usuário consigo mesmo (sem conta exclusiva para o bot).
- Aceitar comandos de texto com argumentos enviados pelo usuário autorizado, com a sintaxe definida pela skill de comandos do projeto.
- Responder inicialmente apenas a comandos enviados pelo próprio usuário; mensagens de outros participantes não devem ser processadas nesta etapa.
- Permitir o registro de despesas e ganhos, com validação dos argumentos e confirmação ou erro em resposta no WhatsApp.
- Persistir os registros financeiros em PostgreSQL.
- Manter separação clara entre o transporte do WhatsApp, o processamento de comandos, as regras financeiras e a persistência, sem criar abstrações ou camadas além do necessário para a primeira versão.
- Manter o projeto experimental, simples e preparado para evolução incremental, incluindo a possibilidade futura de autorizar outros usuários e adicionar novos comandos.

### Fora de escopo nesta primeira versão

- Lembretes, mensagens periódicas e envio de mensagens para outros contatos.
- Integrações com APIs externas e ações automatizadas.
- Consultas, relatórios ou edição/exclusão de registros financeiros.
- Interface web, aplicativo móvel ou conta dedicada do bot.
- Autorização de comandos por usuários diferentes do dono da conta.

Esses itens poderão ser propostos em mudanças futuras.

## Capabilities

### New Capabilities

- `whatsapp-command-interface`: recepção de mensagens na conversa do usuário com ele mesmo, reconhecimento de comandos de texto com argumentos, restrição inicial ao usuário autorizado e envio de respostas pelo WhatsApp.
- `financial-records`: registro de despesas e ganhos a partir de comandos, incluindo validação dos dados e persistência em PostgreSQL.

### Modified Capabilities

Nenhuma.

## Impact

- Novo código-fonte em JavaScript e configuração de execução do bot com `whatsapp-web.js`.
- Nova integração com PostgreSQL e definição de esquema para registros financeiros e configuração de acesso.
- Dependência operacional da sessão autenticada da conta pessoal do usuário no WhatsApp e de uma instância PostgreSQL disponível.
- Interface conversacional baseada em comandos de texto; a sintaxe dos comandos será definida pela skill de comandos do projeto.
