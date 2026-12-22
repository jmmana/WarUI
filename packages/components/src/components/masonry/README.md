# war-masonry

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `resolveTracks` (masonry-model.ts): runs on every default mount (proved by core-honest).
- `pack` (masonry-model.ts): runs on every default mount (proved by core-honest).
- `everyItem` (masonry-base-item-lookup.ts): runs on every default mount (proved by core-honest).
- `packNow` (masonry-base-pack.ts): runs on every default mount (proved by core-honest).
- `go` (masonry-base-pack.ts): runs on every default mount (proved by core-honest).
- `sequence` (masonry-base-schedule.ts): runs on every default mount (proved by core-honest).
- `cancelAnimations` (masonry-base-play.ts): runs on every default mount (proved by core-honest).
