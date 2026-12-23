---
name: scheduled-actions
description: Use somente ao especificar, implementar ou revisar lembretes, mensagens periódicas ou outras ações agendadas no Jarvis. Define persistência de agenda, fuso, idempotência, retries, concorrência e testes com relógio controlado.
---

# Ações agendadas

## Quando usar

Use esta skill somente quando a mudança incluir lembretes, mensagens periódicas ou execução futura programada. Não crie infraestrutura de agendamento antes de existir uma funcionalidade que a exija.

## Regras de especificação

- A spec deve definir fuso (`BOT_TIMEZONE`), formato de data/hora, recorrência, estado ativo/inativo/cancelado, próxima execução e comportamento para execuções perdidas.
- Dados da agenda ficam no PostgreSQL; timers em memória não podem ser a única fonte de verdade.
- Defina explicitamente se a entrega é pelo menos uma vez ou no máximo uma vez e como evitar duplicidade. Idempotência deve ser baseada em chave/registro persistido, não apenas em estado em memória.
- Atualizações e cancelamentos devem definir quando passam a valer para a próxima execução.
- Execuções só podem ser criadas/alteradas por remetentes autorizados conforme a política da funcionalidade.
- Não introduza fila externa, worker distribuído ou cron complexo sem necessidade concreta.

## Implementação

- Persista o agendamento, a próxima execução e o histórico/estado de entrega necessários.
- Ao processar vencimentos, reserve/claim o agendamento de forma transacional para evitar que duas execuções concorrentes enviem a mesma ação.
- Em reinício, recupere o estado do banco em vez de confiar no agendador anterior.
- Falhas de envio devem seguir política definida na spec (retries com limite/backoff, registro de tentativa e tratamento de falha definitiva), sem loop infinito.
- Nunca registre conteúdo sensível de mensagens nos logs.

## Verificação

- Injete ou controle o relógio nos testes para não depender do tempo real.
- Cubra: cálculo de próxima execução, fuso e mudança de horário de verão quando aplicável, persistência entre reinícios, prevenção de entrega duplicada, execução concorrente, cancelamento/atualização, falha de envio com retry e execução perdida.
- Faça smoke manual apenas quando houver uma funcionalidade agendada implementada, confirmando execução no horário esperado e comportamento após reinício.
