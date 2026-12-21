# war-resizable-box

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `applyProvider` (resizable-box-base-provider.ts): runs on every default mount (proved by core-honest).
- `getSize` (resizable-box-base-geometry.ts): runs on every default mount (proved by core-honest).
- `activeHandles` (resizable-box-base-sizing.ts): runs on every default mount (proved by core-honest).
- `onWindow` (resizable-box-base-drag.ts): runs on every default mount (proved by core-honest).
- `endDrag` (resizable-box-base-drag.ts): runs on every default mount (proved by core-honest).
- `handle` (resizable-box-base-keyboard.ts): runs on every default mount (proved by core-honest).
- `render` (resizable-box-base-keyboard.ts): runs on every default mount (proved by core-honest).
- `constructor` (war-resizable-box.ts): runs on every default mount (proved by core-honest).
- `requestUpdate` (war-resizable-box.ts): runs on every default mount (proved by core-honest).
- `connectedCallback` (war-resizable-box.ts): runs on every default mount (proved by core-honest).
- `disconnectedCallback` (war-resizable-box.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (war-resizable-box.ts): runs on every default mount (proved by core-honest).
- `updated` (war-resizable-box.ts): runs on every default mount (proved by core-honest).
