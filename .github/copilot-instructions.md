# Copilot instructions
Follow AGENTS.md in the repository root. Read the relevant issue and existing PRs. The stack is fixed by ADR-001 (#212); implement only approved issues (foundation #213–#218 first) and do not add dependencies outside ADR-001 without justification in the PR. Keep repository content in English; link every PR to an issue and report actual verification evidence. Never publish packages.


Token and model policy: see the "Token and model policy" section of AGENTS.md.

Component weight rules: optional code goes in `features/` files declared with `defineFeatures` (never in a component core), defaults are fresh inline `[]`/`{}`, no function is copied between components. See the "Component weight rules" section of CONTRIBUTING.md; run `node scripts/check-components.mjs` before pushing.
