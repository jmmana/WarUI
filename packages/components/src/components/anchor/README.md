# war-anchor

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `flattenAnchorItems` (anchor-model.ts): runs on every default mount (proved by core-honest).
- `view` (anchor-base-discovery.ts): runs on every default mount (proved by core-honest).
- `applyValue` (anchor-base-discovery.ts): runs on every default mount (proved by core-honest).
- `applyAttach` (anchor-base-discovery.ts): runs on every default mount (proved by core-honest).
- `getSource` (anchor-base-discovery.ts): runs on every default mount (proved by core-honest).
- `fixedOffset` (anchor-base-discovery.ts): runs on every default mount (proved by core-honest).
- `openHash` (anchor-base-scrolling.ts): runs on every default mount (proved by core-honest).
- `applyRead` (anchor-base-read-state.ts): runs on every default mount (proved by core-honest).
- `emitValue` (anchor-base-read-state.ts): runs on every default mount (proved by core-honest).
- `locale` (anchor-base-locale.ts): runs on every default mount (proved by core-honest).
- `getText` (anchor-base-locale.ts): runs on every default mount (proved by core-honest).
- `getHeadingText` (anchor-base-locale.ts): runs on every default mount (proved by core-honest).
- `applyKeys` (anchor-base-handlers.ts): runs on every default mount (proved by core-honest).
- `render` (anchor-base-render.ts): runs on every default mount (proved by core-honest).
- `constructor` (anchor-base-state-properties.ts): runs on every default mount (proved by core-honest).
- `constructor` (anchor-base-locale-properties.ts): runs on every default mount (proved by core-honest).
- `constructor` (anchor-base-appearance-properties.ts): runs on every default mount (proved by core-honest).
- `constructor` (anchor-base-scroll-properties.ts): runs on every default mount (proved by core-honest).
- `constructor` (anchor-base-navigation-properties.ts): runs on every default mount (proved by core-honest).
- `constructor` (anchor-base-source-properties.ts): runs on every default mount (proved by core-honest).
- `connectedCallback` (war-anchor.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (war-anchor.ts): runs on every default mount (proved by core-honest).
- `updated` (war-anchor.ts): runs on every default mount (proved by core-honest).
- `firstUpdated` (war-anchor.ts): runs on every default mount (proved by core-honest).
