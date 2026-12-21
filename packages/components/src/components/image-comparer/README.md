# war-image-comparer

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `loadMetadata` (image-comparer-base-analysis.ts): runs on every default mount (proved by core-honest).
- `loadHistogram` (image-comparer-base-analysis.ts): runs on every default mount (proved by core-honest).
- `key` (image-comparer-base-input.ts): runs on every default mount (proved by core-honest).
- `render` (image-comparer-base-render.ts): runs on every default mount (proved by core-honest).
- `constructor` (image-comparer-base-behavior-properties.ts): runs on every default mount (proved by core-honest).
- `connectedCallback` (war-image-comparer.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (war-image-comparer.ts): runs on every default mount (proved by core-honest).
- `updated` (war-image-comparer.ts): runs on every default mount (proved by core-honest).
