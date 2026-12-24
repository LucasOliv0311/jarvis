# Proposal

## Why

O usuário precisa descobrir rapidamente quais comandos estão disponíveis e como informar seus argumentos sem consultar documentação externa.

O comando `!ajuda` centraliza essa descoberta na conversa consigo mesmo e permite mostrar detalhes de um único comando.

## What Changes

- Adicionar o comando `!ajuda`.
- Com `!ajuda` sem argumentos, listar todos os comandos disponíveis com uma breve descrição.
- Com `!ajuda <comando>` sem usar `!`, mostrar sintaxe, argumentos e breve descrição do comando informado.
- Normalizar o nome do comando em minúsculo e sem acentos.
- Responder com erro curto para comando desconhecido ou argumentos extras.
- Manter a política padrão: somente o dono na conversa consigo mesmo.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `whatsapp-command-interface`: amplia o roteamento com listagem e detalhes dos comandos disponíveis.

## Impact

- Novo handler de ajuda no registry de comandos.
- Catálogo centralizado de sintaxe e descrição dos comandos.
- Novos testes unitários e de integração.
- Atualização do README com exemplos.

## Fora de escopo

- Ajuda pública para outros usuários ou conversas.
- Geração dinâmica por introspecção dos handlers.
- Ajuda em outros idiomas.
