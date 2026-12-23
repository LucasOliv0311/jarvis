# AGENTS.md

## Project state
- Early-stage/greenfield repo: only `README.md`, `LICENSE`, and an OpenSpec scaffold exist. There is no source code, package manifest, build, test, lint, or CI setup yet—verify the intended stack and tooling before adding any.
- This is a personal multitasking WhatsApp bot experiment integrating external APIs and local servers. The README is in Portuguese; keep user-facing docs consistent with it.

## OpenSpec (spec-driven development)
- All feature work is managed through OpenSpec using `openspec/config.yaml` (`schema: spec-driven`). This applies to relevant features and changes, following the full flow: proposal, specification, planning/tasks, implementation, and archiving.
- Keep instructions, specs, and workflow artifacts agent-agnostic so the project can be worked on with OpenCode, Codex, or other AI agents interchangeably.
- Layout: active specs live in `openspec/specs/`, in-progress changes in `openspec/changes/`, and completed changes in `openspec/changes/archive/`.
- `openspec/config.yaml` currently defines only the schema; its context/rules/operations sections are commented examples. Put durable project-wide SDD constraints there, not in one-off prompts.
- The OpenSpec CLI is installed locally on the Windows machine (version 2.4.2) and available on PATH.

## Architectural principles
- Favor modularity, separation of responsibilities, maintainability, and simplicity.
- Avoid anticipating abstractions or adding complexity before there is an actual need for them.
