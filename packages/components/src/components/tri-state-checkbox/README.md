# war-tri-state-checkbox

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `validity` (tri-state-base-validity.ts): runs on every default mount (proved by core-honest).
- `syncTestHooks` (tri-state-base-helpers.ts): runs on every default mount (proved by core-honest).
- `state` (tri-state-base-state-properties.ts): runs on every default mount (proved by core-honest).
