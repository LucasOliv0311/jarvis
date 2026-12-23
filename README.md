# jarvis

Um bot pessoal de WhatsApp multitarefas. Este repositório experimental integra `whatsapp-web.js` e PostgreSQL para registrar despesas e ganhos por comandos de texto na conversa do usuário consigo mesmo.

## Pré-requisitos

- Node.js 22 ou superior
- npm
- Docker e Docker Compose (para o PostgreSQL local)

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

   As variáveis `PGUSER`, `PGPASSWORD` e `PGDATABASE` também configuram o container na primeira criação do volume. Se alterá-las depois, recrie o volume com `docker compose down -v` antes de subir o container novamente.

4. Aplique as migrações do banco:

   ```powershell
   npm run db:migrate
   ```

   O comando pode ser executado novamente com segurança: migrações já aplicadas não são reaplicadas.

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
