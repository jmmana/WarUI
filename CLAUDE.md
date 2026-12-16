# Claude Code

**Unbreakable rules (owner, 2026-12-16):** (1) Empty-shell core: a component's core has no functions, not even basic ones; it only registers the element and renders host and slot. Every function (disabled, loading, variants, sizes, icons, keyboard...) lives in its own module, downloaded only when the page uses it. (2) Never heavier than Google: first load must be the same as or lighter than the Material Web equivalent (gzip -9 of an esbuild minified ESM bundle, CSS ignored; targets in #3882). Full text: [CONTRIBUTING.md](CONTRIBUTING.md#unbreakable-rules-owner-2026-12-16).

Follow [AGENTS.md](AGENTS.md), especially the **Token and model policy**: explore with Haiku, develop with Sonnet, plan and review core work with Opus, use Fable only as a last resort or for security-sensitive code. Pass `model` explicitly when launching sub-agents.

Component weight rules: optional code goes in `features/` files declared with `defineFeatures` (never in a component core), defaults are fresh inline `[]`/`{}`, no function is copied between components. Read the section in [CONTRIBUTING.md](CONTRIBUTING.md#component-weight-rules); run `node scripts/check-components.mjs` before pushing.
