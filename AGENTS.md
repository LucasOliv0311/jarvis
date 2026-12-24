# AGENTS.md

## Project state
- Early-stage/greenfield repo: no source code, package manifest, build, test, lint, or CI exists yet. Only `README.md`, `LICENSE`, `AGENTS.md`, OpenSpec, and `.agents/skills/` are present—define and verify tooling before relying on it.
- This is a personal multitasking WhatsApp bot experiment integrating external APIs and local servers. Confirmed initial stack: JavaScript (Node.js), `whatsapp-web.js`, and PostgreSQL. There is no dedicated bot account; it runs on the user's personal WhatsApp account in the self-chat. The README is in Portuguese; keep user-facing docs consistent.
- Commands default to owner-only access (`OWNER_WHATSAPP_ID`) in the self-chat. A command spec may explicitly allow other senders or conversation scopes.

## OpenSpec (spec-driven development)
- All feature work is managed through OpenSpec using `openspec/config.yaml` (`schema: spec-driven`). This applies to relevant features and changes, following the full flow: proposal, specification, planning/tasks, implementation, and archiving.
- Keep instructions, specs, and workflow artifacts agent-agnostic so the project can be worked on with OpenCode, Codex, or other AI agents interchangeably.
- Layout: active specs live in `openspec/specs/`, in-progress changes in `openspec/changes/`, and completed changes in `openspec/changes/archive/`.
- `openspec/config.yaml` currently defines only the schema; its context/rules/operations sections are commented examples. Put durable project-wide SDD constraints there, not in one-off prompts.
- The OpenSpec CLI is installed locally on the Windows machine (version 2.4.2) and available on PATH.

## Project skills
- Agent-agnostic project skills live in `.agents/skills/`.
- `command-creation`: command syntax `!COMANDO ARGS`, argument conventions, access policy, responses, and rules for creating/reviewing commands.
- `whatsapp-integration`: `whatsapp-web.js` transport, session/QR, self-chat and authorization policies.
- `postgres-finance`: PostgreSQL migrations, schema, queries, and financial persistence.
- `bot-verification`: automated tests, manual smoke checks, and OpenSpec validation before completion/archive.
- `scheduled-actions`: only when implementing reminders, periodic messages, or other scheduled actions.

## Architectural principles
- Favor modularity, separation of responsibilities, maintainability, and simplicity.
- Avoid anticipating abstractions or adding complexity before there is an actual need for them.

## Git workflow
- After completing and verifying each task in `tasks.md`, mark its checkbox and commit the task's changes (including the checkbox update), then push to the current branch before starting the next task.
- Never commit `.env`, credentials, or WhatsApp session files.
