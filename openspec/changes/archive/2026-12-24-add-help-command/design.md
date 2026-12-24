# Design

## Context

Ver `proposal.md` para motivação e escopo. O bot já possui um registry simples de comandos e políticas de acesso centralizadas no handler WhatsApp.

## Goals / Non-Goals

**Goals:**
- Listar os comandos disponíveis com descrições curtas.
- Mostrar sintaxe e argumentos de um comando específico.
- Validar nomes conhecidos e argumentos extras.
- Reutilizar o padrão existente de parser, registry e respostas.

**Non-Goals:**
- Descobrir handlers por introspecção.
- Consultar PostgreSQL ou persistir dados.
- Suportar ajuda pública ou múltiplos idiomas.
- Gerar páginas, menus ou formatos ricos.

## Decisions

- Criar um catálogo estático em `src/commands/help.js` contendo nome, sintaxe e descrição.
- Usar o catálogo também no comando geral e no detalhe individual.
- Normalizar o argumento com `NFD`, remoção de acentos e lowercase, seguindo o parser existente.
- Implementar `!ajuda` como handler simples no mesmo registry financeiro, sem dependência de persistência.
- Centralizar todas as respostas em `src/commands/responses.js`.
- Aceitar apenas zero ou um argumento; qualquer outro valor responderá erro.
- O catálogo inicial incluirá `despesa`, `ganho` e `resumo`, além de `ajuda`.

### Alternativas consideradas

- Catálogo derivado dos handlers: rejeitada pela falta de sintaxe humana e descrição legível nos objetos atuais.
- Leitura do README: rejeitada por acoplamento frágil e necessidade de parsing de documentação.
- Persistência de ajuda no banco: rejeitada por ser informação estática e não exigir durabilidade.

## Risks / Trade-offs

- Catálogo pode ficar desatualizado quando um comando muda → manter documentação e testes cobrindo os nomes/sintaxes existentes.
- Nome com acento ou maiúsculas → normalizar antes da busca.
- Comando desconhecido não deve expor comandos inexistentes → retornar lista curta de encontrados ou mensagem de desconhecido.

## Migration Plan

1. Criar catálogo e handler de ajuda.
2. Registrar `ajuda` no registry.
3. Adicionar testes unitários e de integração do router.
4. Atualizar README e validar.
5. Executar smoke manual na conversa consigo mesmo.

Não há migração de banco.
