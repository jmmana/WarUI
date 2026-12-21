# war-toggle-button

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `vars` (toggle-button-visual.ts): runs on every default mount (proved by core-honest).
- `toAttribute` (toggle-button-base-content-properties.ts): runs on every default mount (proved by core-honest).
- `toAttribute` (toggle-button-base-appearance-properties.ts): runs on every default mount (proved by core-honest).
- `pressed` (toggle-button-base-value-properties.ts): runs on every default mount (proved by core-honest).
- `valueFor` (toggle-button-base-commit.ts): runs on every default mount (proved by core-honest).
- `hardDisabled` (toggle-button-base-commit.ts): runs on every default mount (proved by core-honest).
- `write` (toggle-button-base-commit.ts): runs on every default mount (proved by core-honest).
- `syncFlags` (toggle-button-base-commit.ts): runs on every default mount (proved by core-honest).
- `syncForm` (toggle-button-base-commit.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (toggle-button-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `updated` (toggle-button-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `firstUpdated` (toggle-button-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `handlePointerDown` (toggle-button-base-handlers.ts): runs on every default mount (proved by core-honest).
- `render` (toggle-button-base-render.ts): runs on every default mount (proved by core-honest).
