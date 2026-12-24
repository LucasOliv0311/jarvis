# Tasks

## 1. Catálogo e respostas da ajuda

- [x] 1.1 Criar catálogo estático dos comandos disponíveis com nome, sintaxe e descrição breve; verificar com testes unitários que ajuda geral lista `despesa`, `ganho`, `resumo` e `ajuda`.
- [x] 1.2 Normalizar o nome recebido em minúsculo e sem acentos e buscar os detalhes correspondentes; verificar com testes unitários nomes válidos, maiúsculas, acentos e nomes desconhecidos.
- [x] 1.3 Formatar a ajuda geral, detalhes por comando e erros de argumento desconhecido; verificar com testes unitários que as respostas são claras e não vazam detalhes internos.

## 2. Handler e registro do comando

- [ ] 2.1 Implementar o handler `ajuda` no módulo de comandos, rejeitando mais de um argumento; verificar com testes unitários ajuda geral, detalhe válido e argumentos extras.
- [ ] 2.2 Registrar `ajuda` no registry financeiro e testar o roteamento completo; verificar com testes unitários e de integração que o router encaminha a ajuda corretamente.
- [ ] 2.3 Confirmar que o handler mantém a política owner-only na conversa consigo mesmo; verificar com testes unitários para dono válido, terceiro e outra conversa.

## 3. Documentação e verificações

- [ ] 3.1 Atualizar o README com `!ajuda`, `!ajuda <comando>` e exemplos de detalhamento; verificar que os exemplos correspondem às respostas implementadas.
- [ ] 3.2 Executar `npm test` e verificar que todos os testes unitários e de integração passam.
- [ ] 3.3 Executar `openspec validate add-help-command --strict` e verificar que a change é válida sem erros ou avisos.
- [ ] 3.4 Executar o bot autenticado na conta pessoal e verificar na conversa consigo mesmo: ajuda geral, detalhe de cada comando, nome desconhecido, argumentos extras e silêncio para terceiro.

## Workflow follow-up

- Após revisão e implementação aprovadas, arquivar a change e sincronizar a capacidade `whatsapp-command-interface` com `openspec/specs/`.
