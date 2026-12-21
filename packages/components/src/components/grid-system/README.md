# war-grid-system

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `schedule` (grid-system-base-cells.ts): runs on every default mount (proved by core-honest).
- `bind` (grid-system-base-cells.ts): runs on every default mount (proved by core-honest).
- `cells` (grid-system-base-cells.ts): runs on every default mount (proved by core-honest).
- `resolveColumns` (grid-system-base-layout.ts): runs on every default mount (proved by core-honest).
- `apply` (grid-system-base-layout.ts): runs on every default mount (proved by core-honest).
- `onFocusIn` (grid-system-base-interaction.ts): runs on every default mount (proved by core-honest).
- `render` (grid-system-base-render.ts): runs on every default mount (proved by core-honest).
- `constructor` (grid-system-base-column-properties.ts): runs on every default mount (proved by core-honest).
- `requestStats` (war-grid-system.ts): runs on every default mount (proved by core-honest).
- `connectedCallback` (war-grid-system.ts): runs on every default mount (proved by core-honest).
- `disconnectedCallback` (war-grid-system.ts): runs on every default mount (proved by core-honest).
- `updated` (war-grid-system.ts): runs on every default mount (proved by core-honest).
