# war-button

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `renderButtonExtras` (button-render.ts): runs on every default mount (proved by core-honest).
- `renderButtonTail` (button-render.ts): runs on every default mount (proved by core-honest).
- `getButton` (button-base-api.ts): runs on every default mount (proved by core-honest).
