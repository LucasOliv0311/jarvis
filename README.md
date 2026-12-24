# jarvis

Um bot pessoal de WhatsApp multitarefas. Este repositório experimental integra `whatsapp-web.js` e PostgreSQL para registrar despesas e ganhos por comandos de texto na conversa do usuário consigo mesmo.

## Pré-requisitos

- Node.js 22 ou superior
- npm
- Docker e Docker Compose (para o PostgreSQL local)
- WhatsApp instalado no celular da conta que executará o bot

## Configuração inicial

1. Instale as dependências:

   ```powershell
   npm install
   ```

2. Suba o PostgreSQL local:

   ```powershell
   docker compose up -d
   ```

3. Crie o arquivo de ambiente a partir do exemplo e preencha os valores:

   ```powershell
   Copy-Item .env.example .env
   ```

   | Variável | Descrição | Padrão local |
   | --- | --- | --- |
   | `PGHOST` | Host do PostgreSQL | `localhost` |
   | `PGPORT` | Porta do PostgreSQL | `5432` |
   | `PGUSER` | Usuário do PostgreSQL | `postgres` |
   | `PGPASSWORD` | Senha do PostgreSQL | `postgres` |
   | `PGDATABASE` | Nome do banco | `jarvis` |
   | `OWNER_WHATSAPP_ID` | Identificador WhatsApp do usuário autorizado | — |
   | `BOT_TIMEZONE` | Fuso IANA usado para interpretar datas, como `America/Sao_Paulo` | Fuso do sistema |
   | `WHATSAPP_SESSION_PATH` | Caminho local da sessão do `whatsapp-web.js` | `.wwebjs_auth` |
| `WHATSAPP_HEADLESS` | Executa o Chrome sem janela visível (`true`) ou abre uma janela para autenticação/manual (`false`) | `true` |

   `OWNER_WHATSAPP_ID` é obrigatório e deve estar no formato retornado pelo `whatsapp-web.js` para a conta autenticada, normalmente `<código do país><DDD><número>@c.us` (por exemplo, `5511999999999@c.us`) ou `<identificador>@lid` em contas que usam LID. Comandos enviados por outra conta ou em outra conversa são ignorados.

   As variáveis `PGUSER`, `PGPASSWORD` e `PGDATABASE` também configuram o container na primeira criação do volume. Se alterá-las depois, recrie o volume com `docker compose down -v` antes de subir o container novamente.

4. Aplique as migrações do banco:

   ```powershell
   npm run db:migrate
   ```

   O comando pode ser executado novamente com segurança: migrações já aplicadas não são reaplicadas.

## Execução

Com o PostgreSQL em execução e o `.env` configurado:

```powershell
npm start
```

Na primeira execução, ou quando a sessão local não estiver válida, o bot exibirá um QR code no terminal. Para autenticar:

1. Abra o WhatsApp no celular da conta autorizada.
2. Acesse **Aparelhos conectados** (ou **Dispositivos conectados**).
3. Toque em **Conectar aparelho** e escaneie o QR exibido no terminal.

Após a autenticação, a sessão é salva localmente em `WHATSAPP_SESSION_PATH` (por padrão, `.wwebjs_auth/`) e reutilizada nas próximas execuções, sem novo QR. Enquanto o bot estiver rodando, mantenha o terminal aberto. Pressione `Ctrl+C` para encerrá-lo graciosamente.

Se o QR ou o login não forem exibidos corretamente no terminal, execute o Chrome com janela visível:

```powershell
$env:WHATSAPP_HEADLESS='false'
npm start
```

Mantém o modo visível apenas na sessão atual do terminal. Para voltar ao modo padrão, execute `$env:WHATSAPP_HEADLESS='true'` ou remova a variável do ambiente.

Se for necessário forçar uma nova autenticação, pare o bot e remova a pasta de sessão configurada antes de iniciar novamente.

## Comandos

Envie os comandos na conversa do seu próprio número consigo mesmo. A mensagem precisa começar com `!`:

- **Registrar despesa:** `!despesa <valor> <data> <descrição>`

  Exemplos:

  ```text
  !despesa 20 23/12 açaí
  !despesa 20,50 23/12/2026 açaí com granola
  ```

  - Valor: número positivo, inteiro ou decimal com `.` ou `,`, até duas casas decimais e sem separador de milhar.
  - Data: `DD/MM` ou `DD/MM/AAAA`, precisa ser uma data de calendário válida. Sem ano, é usado o ano corrente no fuso `BOT_TIMEZONE`.
  - Descrição: texto não vazio; pode conter várias palavras, acentos e espaços internos.

  Em caso de sucesso, o bot confirma o registro na mesma conversa. Argumentos inválidos recebem uma resposta de erro e não são persistidos. Comandos não reconhecidos recebem uma resposta informando que o comando não foi reconhecido.

- **Registrar ganho:** `!ganho <valor> <data> <descrição>`

  Exemplos:

  ```text
  !ganho 300 23/12 salário
  !ganho 300,50 23/12/2026 salário com bônus
  ```

  Valem as mesmas regras de valor, data e descrição da despesa. O ganho é persistido separadamente com tipo `income` e confirmado com a resposta `Ganho registrado: ...`.

- **Consultar resumo mensal:** `!resumo [MM/AAAA] [ganho|despesa|saldo]`

  Sem argumentos, consulta o mês atual no fuso `BOT_TIMEZONE`:

  ```text
  !resumo
  ```

  Resposta completa:

  ```text
  Resumo de dezembro/2026:
  Ganhos: R$ 1.500,00
  Despesas: R$ 600,00
  Saldo: R$ 900,00
  ```

  Para consultar outro mês, informe `MM/AAAA`:

  ```text
  !resumo 12/2026
  ```

  O segundo argumento opcional pode ser `ganho`, `despesa` ou `saldo` em minúsculo. Ele faz o bot responder apenas o total solicitado:

  ```text
  !resumo 12/2026 ganho
  !resumo 12/2026 despesa
  !resumo 12/2026 saldo
  ```

  O filtro também pode ser usado sem período e será aplicado ao mês atual:

  ```text
  !resumo ganho
  ```

  Períodos fora de `MM/AAAA`, meses inexistentes e filtros diferentes de `ganho`, `despesa` ou `saldo` recebem uma resposta de erro e não consultam o banco.

- **Listar comandos:** `!ajuda`

  Lista os comandos disponíveis e uma breve descrição de cada um:

  ```text
  !ajuda
  ```

- **Ver detalhes de um comando:** `!ajuda <comando>`

  Informe o nome do comando sem a marca `!`:

  ```text
  !ajuda despesa
  !ajuda ganho
  !ajuda resumo
  !ajuda ajuda
  ```

  A resposta mostra a sintaxe, os argumentos esperados e uma breve descrição do comando. Nomes desconhecidos recebem uma mensagem de erro e mais de um argumento não é aceito.

- **Criar lembrete:** `!lembrete <DD/MM|DD/MM/AAAA> [HH:MM] <mensagem>`

  Quando a hora é omitida, o lembrete é criado às `09:00` no fuso `BOT_TIMEZONE`. A data pode conter ou omitir o ano:

  ```text
  !lembrete 25/12 natal
  !lembrete 25/12/2026 14:30 enviar relatório
  ```

  A resposta inclui o ID do lembrete:

  ```text
  Lembrete criado #1 para 25/12/2026 às 09:00 - natal.
  ```

- **Listar lembretes pendentes:** `!lembretes`

  ```text
  !lembretes
  ```

  A resposta lista o ID, data, hora e mensagem de cada lembrete pendente.

- **Cancelar lembrete:** `!cancelarlembrete <id>`

  ```text
  !cancelarlembrete 1
  ```

  O ID deve corresponder a um lembrete pendente. Lembretes já enviados ou cancelados não podem ser cancelados novamente.

## Testes

Os testes de integração usam um banco PostgreSQL dedicado, derivado de `PGDATABASE` com o sufixo `_test` (por padrão, `jarvis_test`). Crie esse banco uma vez, por exemplo:

```powershell
docker exec jarvis-postgres psql -U postgres -d postgres -c "CREATE DATABASE jarvis_test;"
```

Execute a suíte:

```powershell
npm test
```

## Configuração sensível

- `.env` e os diretórios de sessão/cache do WhatsApp são ignorados pelo Git.
- Nunca versione credenciais, QR codes ou arquivos de sessão.
