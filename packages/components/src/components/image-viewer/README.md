# war-image-viewer

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `loadMetadata` (image-viewer-base-metadata.ts): runs on every default mount (proved by core-honest).
- `key` (image-viewer-base-input.ts): runs on every default mount (proved by core-honest).
- `render` (image-viewer-base-render.ts): runs on every default mount (proved by core-honest).
- `constructor` (image-viewer-base-behavior-properties.ts): runs on every default mount (proved by core-honest).
- `connectedCallback` (war-image-viewer.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (war-image-viewer.ts): runs on every default mount (proved by core-honest).
- `updated` (war-image-viewer.ts): runs on every default mount (proved by core-honest).
