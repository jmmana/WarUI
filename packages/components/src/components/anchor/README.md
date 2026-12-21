# war-anchor

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `getWatch` (anchor-scroll-watch.ts): runs on every default mount (proved by core-honest).
- `scroller` (anchor-base-discovery.ts): runs on every default mount (proved by core-honest).
- `entries` (anchor-base-discovery.ts): runs on every default mount (proved by core-honest).
- `measure` (anchor-base-scrolling.ts): runs on every default mount (proved by core-honest).
- `getVisibleEntries` (anchor-base-render.ts): runs on every default mount (proved by core-honest).
- `renderBody` (anchor-base-render.ts): runs on every default mount (proved by core-honest).
- `renderNav` (anchor-base-render.ts): runs on every default mount (proved by core-honest).
