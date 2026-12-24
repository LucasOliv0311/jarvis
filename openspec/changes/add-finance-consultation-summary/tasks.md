# Tasks

## 1. Parsing e validação do resumo

- [x] 1.1 Implementar parsing de `!resumo [MM/AAAA] [ganho|despesa|saldo]`, considerando o mês atual quando o período é omitido e o filtro opcional em minúsculo; verificar com testes unitários todas as formas válidas e argumentos extras.
- [x] 1.2 Implementar validação de período `MM/AAAA` e filtro permitido, sem aceitar meses inexistentes ou filtros em outro formato; verificar com testes unitários períodos válidos, meses inválidos, anos inválidos e filtros inválidos.
- [x] 1.3 Implementar respostas padronizadas para resumo completo, resumo filtrado, período inválido e filtro inválido; verificar com testes unitários os valores formatados em reais e o nome completo do mês.

## 2. Consulta agregada PostgreSQL

- [x] 2.1 Implementar operação de agregação mensal no módulo financeiro do PostgreSQL, consultando ganhos, despesas e saldo por intervalo inclusivo do mês; verificar com teste de integração que os totais são calculados corretamente sem ponto flutuante.
- [x] 2.2 Cobrir o período sem registros e meses parciais com dados mistos no mesmo banco; verificar por testes de integração que ausências retornam zero e os registros fora do período são ignorados.
- [x] 2.3 Implementar falha segura da consulta e resposta genérica ao usuário sem vazamento de detalhes financeiros; verificar com testes unitários e de integração simulando erro do banco.

## 3. Comando WhatsApp de resumo

- [x] 3.1 Implementar o handler `resumo` reutilizando o registry e o pool existentes, respeitando a política padrão de dono na conversa consigo mesmo; verificar com testes unitários que dono válido processa o comando e terceiros/conversas externas são ignorados.
- [x] 3.2 Registrar `resumo` no registro de comandos financeiros e conectar a agregação PostgreSQL; verificar com testes unitários e de integração que os comandos completo e filtrado chamam a consulta correta e respondem na conversa.
- [x] 3.3 Atualizar `README.md` com a sintaxe `!resumo [MM/AAAA] [ganho|despesa|saldo]`, exemplos completos e filtrados e explicação de mês atual; verificar que os exemplos correspondem às respostas implementadas.

## 4. Verificação de integração

- [x] 4.1 Executar `npm test` e verificar que todos os testes unitários e de integração passam.
- [x] 4.2 Executar `openspec validate add-finance-consultation-summary --strict` e verificar que a mudança é válida sem erros ou avisos.
- [ ] 4.3 Executar o bot autenticado na conta pessoal e verificar na conversa consigo mesmo: resumo do mês atual, mês específico, filtros ganho/despesa/saldo, período inválido, filtro inválido e silêncio para remetente não autorizado.

## Workflow follow-up

- Após a implementação aprovada, arquivar a mudança OpenSpec e sincronizar a capacidade `financial-records` e a interface WhatsApp com `openspec/specs/`.
