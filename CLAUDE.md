# Claude Code

Follow [AGENTS.md](AGENTS.md), especially the **Token and model policy**: explore with Haiku, develop with Sonnet, plan and review core work with Opus, use Fable only as a last resort or for security-sensitive code. Pass `model` explicitly when launching sub-agents.

Component weight rules: optional code goes in `features/` files declared with `defineFeatures` (never in a component core), defaults are fresh inline `[]`/`{}`, no function is copied between components. Read the section in [CONTRIBUTING.md](CONTRIBUTING.md#component-weight-rules); run `node scripts/check-components.mjs` before pushing.
