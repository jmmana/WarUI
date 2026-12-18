# Claude Code

**Unbreakable rules (owner, 2026-12-16):** (1) Empty-shell core: a component's core has no functions, not even basic ones; it only registers the element and renders host and slot. Every function (disabled, loading, variants, sizes, icons, keyboard...) lives in its own module, downloaded only when the page uses it. (2) Never heavier than Google (5 % margin): first load must be at most 5 % heavier than the Material Web equivalent (gzip -9 of an esbuild minified ESM bundle, CSS ignored; targets in #3882). (3) Reuse before you write: before creating any function, search the function catalog and the codebase; use or extend what exists, create only if nothing fits, share it between components and document it (what, who uses it, weight); duplicates are rejected (epic #3887). (4) Naming standard: one function per file under functions/<area>/<kebab-name>.ts, names are an approved verb + object in camelCase, full-word variables (booleans is/has/can, constants UPPER_SNAKE, private #), feature files named after their trigger prop, a one-line JSDoc on every function; public API names never change; CI checks new and changed code only. (5) Cheap models for agents: Haiku explores, searches, checks and makes mechanical edits; Sonnet implements everything, core and extraction included; Opus only for a short plan, a final review before a core or public-API PR, or after Sonnet failed twice; Fable never without owner approval; always pass `model` explicitly (no model or a fork inherits the parent's Opus); a local hook denies other launches unless the prompt says `EXCEPCIÓN-MODELO: <reason>`. (7) Small files: a source file has at most 300 lines and a function at most 50, files are named after their purpose (grid-sort.ts, never grid-part2.ts), a file over the limit is split by purpose before any other work on it; CI enforces it with a baseline where existing oversize files and functions may only shrink and generated files are exempt. Full text: [CONTRIBUTING.md](CONTRIBUTING.md#unbreakable-rules-owner-2026-12-16).

Follow [AGENTS.md](AGENTS.md), especially the **Token and model policy** (rule 5): explore with Haiku, develop with Sonnet, Opus only for a short plan or final review, Fable only with owner approval. Pass `model` explicitly when launching sub-agents.

Component weight rules: optional code goes in `features/` files declared with `defineFeatures` (never in a component core), defaults are fresh inline `[]`/`{}`, no function is copied between components. Read the section in [CONTRIBUTING.md](CONTRIBUTING.md#component-weight-rules); run `node scripts/check-components.mjs` before pushing.

## WarSkills

Use the [WarSkills](https://github.com/jmmana/WarSkills) that fit the task. If this project's own rules differ, this project's rules win.

- **war-token-optimizer**: pick the model and delegate. Haiku explores and checks, Sonnet implements, and Opus is only for a short plan or a final review. Always pass `model` when launching a subagent.
- **war-naming** and **war-reuse-first**: for every new or renamed file, function or variable. Search before writing a new function.
- **war-file-splitter**: when a file grows too large or mixes responsibilities.
- **war-test-triage**: run only the affected tests and summarize failures in a few lines.
- **war-public-ready**: before every push to a public repository and before each release.
- **war-readme** and **war-release**: when changing the README or shipping a version.
- **war-size-budget**, **war-polyglot-sdk** and **war-mcp-server**: when the task is about bundle size, a multi-language SDK or an MCP server.
