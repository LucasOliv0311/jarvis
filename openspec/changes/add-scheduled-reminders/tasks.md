# Tasks

## 1. Parsing e validação

- [x] 1.1 Implementar parsing de `!lembrete <data> [hora] <mensagem>`, com `DD/MM` ou `DD/MM/AAAA`, hora `HH:MM` opcional e mensagem restante; verificar com testes unitários com ano/hora omitidos e argumentos extras.
- [x] 1.2 Implementar validação no fuso `BOT_TIMEZONE`, usando ano atual sem ano, 09:00 sem hora e rejeitando datas/horas inválidas ou anteriores ao relógio atual; verificar com testes controlados por relógio, virada de ano e horário de verão.
- [x] 1.3 Implementar respostas padronizadas de criação, data/hora inválida, mensagem vazia e horário passado; verificar com testes unitários os textos e ausência de efeitos persistidos.

## 2. Persistência PostgreSQL

- [x] 2.1 Criar migração versionada da tabela de lembretes com ID numérico, mensagem, horário UTC, estado, contagem de tentativas e timestamps; verificar aplicação e rollback seguro em banco de teste.
- [ ] 2.2 Implementar criação persistente do lembrete e retornar ID confirmado; verificar com teste de integração que o registro existe com horário UTC correto e mensagem preservada.
- [ ] 2.3 Implementar listagem de lembretes pendentes ordenada por próximo horário e cancelamento por ID; verificar integração com cancelamento válido, ID inexistente e ID já encerrado.
- [ ] 2.4 Implementar reserva transacional de lembrete vencido e mudança de estado após envio/falha; verificar concorrência simulada impedindo duas entregas do mesmo lembrete.

## 3. Execução agendada

- [ ] 3.1 Implementar worker simples com polling controlável e processamento de vencimentos no startup e em ciclos ativos; verificar com relógio controlado que vencidos são encontrados e futuros não são enviados.
- [ ] 3.2 Implementar entrega no WhatsApp pela conversa consigo mesmo e marcar enviado somente após sucesso; verificar com cliente fake que sucesso confirma envio e falha não confirma.
- [ ] 3.3 Implementar retries limitados e estado falhou após esgotar tentativas; verificar contagem persistida e ausência de loop infinito.
- [ ] 3.4 Implementar recuperação de lembretes pendentes e reservados após reinício; verificar integração que execução perdida é processada sem duplicidade.
- [ ] 3.5 Integrar worker ao startup e encerramento gracioso do processo; verificar que shutdown para polling e não inicia nova entrega concorrente.

## 4. Comandos WhatsApp

- [ ] 4.1 Implementar `!lembrete` no registry owner-only; verificar unitariamente parsing válido, horário padrão, erro de argumento e ausência de persistência em falha.
- [ ] 4.2 Implementar `!lembretes` no registry owner-only; verificar unitariamente listagem vazia, ordenação e descrição dos IDs pendentes.
- [ ] 4.3 Implementar `!cancelarlembrete <id>` no registry owner-only; verificar unitariamente cancelamento válido e erros para ID inválido/encerrado.
- [ ] 4.4 Atualizar catálogo de ajuda e README com sintaxe, horário padrão, listagem, cancelamento e exemplos; verificar que os exemplos correspondem às respostas implementadas.

## 5. Verificação de integração

- [ ] 5.1 Executar `npm test` e verificar que todos os testes unitários e de integração passam.
- [ ] 5.2 Executar `openspec validate add-scheduled-reminders --strict` e verificar que a change é válida sem erros ou avisos.
- [ ] 5.3 Executar smoke manual autenticado: criar lembrete sem hora, criar com hora, listar, cancelar, confirmar entrega no horário e confirmar ausência de duplicidade após reinício.

## Workflow follow-up

- Após implementação aprovada, arquivar a change e sincronizar `scheduled-reminders` e `whatsapp-command-interface` com `openspec/specs/`.
