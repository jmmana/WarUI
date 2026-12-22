# war-menu-bar

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `text` (menu-bar-base-state.ts): runs on every default mount (proved by core-honest).
- `split` (menu-bar-base-layout.ts): runs on every default mount (proved by core-honest).
- `measure` (menu-bar-base-layout.ts): runs on every default mount (proved by core-honest).
- `handleKey` (menu-bar-base-keys.ts): runs on every default mount (proved by core-honest).
- `render` (menu-bar-base-render.ts): runs on every default mount (proved by core-honest).
- `constructor` (menu-bar-base-state-properties.ts): runs on every default mount (proved by core-honest).
- `constructor` (menu-bar-base-theme-properties.ts): runs on every default mount (proved by core-honest).
- `constructor` (menu-bar-base-shortcut-properties.ts): runs on every default mount (proved by core-honest).
- `constructor` (menu-bar-base-overflow-properties.ts): runs on every default mount (proved by core-honest).
- `constructor` (menu-bar-base-item-properties.ts): runs on every default mount (proved by core-honest).
- `connectedCallback` (war-menu-bar.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (war-menu-bar.ts): runs on every default mount (proved by core-honest).
- `updated` (war-menu-bar.ts): runs on every default mount (proved by core-honest).
