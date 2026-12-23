---
name: bot-verification
description: Use ao testar, verificar ou revisar o bot Jarvis antes de concluir tarefas ou arquivar uma mudança OpenSpec. Define testes unitários/integração, smoke manual, validação OpenSpec e critérios de evidência.
---

# Verificação do bot

## Quando usar

Use esta skill ao adicionar testes, verificar uma implementação, revisar uma mudança ou decidir se uma mudança OpenSpec está pronta para arquivamento.

## Ordem de verificação

1. Execute a suíte automatizada disponível (`npm test`).
2. Valide a mudança OpenSpec com `openspec validate <change> --strict`.
3. Faça o smoke manual aplicável ao ambiente quando a mudança tocar WhatsApp, sessão ou PostgreSQL.
4. Só marque tarefas como concluídas após ter evidência da verificação correspondente.

Se o projeto ainda não tiver script ou ferramenta para uma etapa, registre a ausência em vez de afirmar que foi verificado.

## Testes automatizados

- Use `node:test` para testes unitários de parser, validação financeira, roteamento, formatação de respostas e políticas de acesso.
- Testes de integração de persistência usam PostgreSQL de teste dedicado configurado por ambiente; nunca banco de produção.
- Testes do transporte WhatsApp não devem exigir sessão real nem conta autenticada; use fronteiras substituíveis/fakes para o cliente.
- Cubra caminhos de falha: argumentos inválidos, remetente não permitido, comando desconhecido, erro de banco e garantia de que nenhum dado é persistido quando a operação falha.
- Para comandos, cubra política de acesso padrão (somente dono na conversa própria) e exceções públicas explicitamente especificadas.

## Smoke manual

Quando aplicável, verifique na conta pessoal e na conversa consigo mesmo:

- primeira autenticação por QR e reutilização da sessão após reiniciar;
- registro válido de despesa e ganho com resposta de confirmação;
- comando inválido e comando desconhecido com respostas de erro adequadas;
- mensagem de outro remetente ignorada sem resposta e sem persistência;
- dados preservados no PostgreSQL após reinício;
- falha de banco retornando erro sem confirmar sucesso;
- `.env` e arquivos de sessão fora do Git.

## OpenSpec e conclusão

- Verifique se os cenários da spec têm cobertura correspondente em testes ou evidência manual.
- Não declare conclusão baseada apenas em leitura de código; relate comandos executados, resultados e o que não pôde ser verificado.
- Antes de arquivar, confira que as tarefas estão coerentes com o que foi implementado e que `openspec validate <change> --strict` passa sem erros ou avisos.
