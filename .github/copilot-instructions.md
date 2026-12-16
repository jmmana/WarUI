# Copilot instructions

**Unbreakable rules (owner, 2026-12-16):** (1) Empty-shell core: a component's core has no functions, not even basic ones; it only registers the element and renders host and slot. Every function (disabled, loading, variants, sizes, icons, keyboard...) lives in its own module, downloaded only when the page uses it. (2) Never heavier than Google: first load must be the same as or lighter than the Material Web equivalent (gzip -9 of an esbuild minified ESM bundle, CSS ignored; targets in #3882). (3) Reuse before you write: before creating any function, search the function catalog and the codebase; use or extend what exists, create only if nothing fits, share it between components and document it (what, who uses it, weight); duplicates are rejected (epic #3887). Full text: [CONTRIBUTING.md](../CONTRIBUTING.md#unbreakable-rules-owner-2026-12-16).

Follow AGENTS.md in the repository root. Read the relevant issue and existing PRs. The stack is fixed by ADR-001 (#212); implement only approved issues (foundation #213–#218 first) and do not add dependencies outside ADR-001 without justification in the PR. Keep repository content in English; link every PR to an issue and report actual verification evidence. Never publish packages.


Token and model policy: see the "Token and model policy" section of AGENTS.md.

Component weight rules: optional code goes in `features/` files declared with `defineFeatures` (never in a component core), defaults are fresh inline `[]`/`{}`, no function is copied between components. See the "Component weight rules" section of CONTRIBUTING.md; run `node scripts/check-components.mjs` before pushing.
