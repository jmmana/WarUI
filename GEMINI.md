# Gemini

Follow [AGENTS.md](AGENTS.md), especially the **Token and model policy**: use the small/fast model to explore and run checks, the default model to implement, and the strongest model only to plan a batch, review core or `P0` work, or after two failed attempts.

Component weight rules: optional code goes in `features/` files declared with `defineFeatures` (never in a component core), defaults are fresh inline `[]`/`{}`, no function is copied between components. Read the section in [CONTRIBUTING.md](CONTRIBUTING.md#component-weight-rules); run `node scripts/check-components.mjs` before pushing.
