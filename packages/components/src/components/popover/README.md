# war-popover

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `resolveDataAdapter` (popover-adapter-resolve.ts): runs on every default mount (proved by core-honest).
- `effectiveDensity` (popover-base-position.ts): runs on every default mount (proved by core-honest).
- `boundaryElement` (popover-base-position.ts): runs on every default mount (proved by core-honest).
- `queueReposition` (popover-base-overlay.ts): runs on every default mount (proved by core-honest).
- `renderTrigger` (popover-base-render.ts): runs on every default mount (proved by core-honest).
