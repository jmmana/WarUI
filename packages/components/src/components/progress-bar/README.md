# war-progress-bar

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `range` (progress-metrics.ts): runs on every default mount (proved by core-honest).
- `state` (progress-metrics.ts): runs on every default mount (proved by core-honest).
- `text` (progress-metrics.ts): runs on every default mount (proved by core-honest).
- `percent` (progress-metrics.ts): runs on every default mount (proved by core-honest).
- `display` (progress-metrics.ts): runs on every default mount (proved by core-honest).
- `valueText` (progress-metrics.ts): runs on every default mount (proved by core-honest).
- `zone` (progress-metrics.ts): runs on every default mount (proved by core-honest).
- `restore` (progress-metrics.ts): runs on every default mount (proved by core-honest).
- `accept` (progress-lifecycle.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (progress-lifecycle.ts): runs on every default mount (proved by core-honest).
- `announce` (progress-lifecycle.ts): runs on every default mount (proved by core-honest).
- `updated` (progress-lifecycle.ts): runs on every default mount (proved by core-honest).
- `renderTrack` (progress-render.ts): runs on every default mount (proved by core-honest).
- `accessibleName` (progress-render.ts): runs on every default mount (proved by core-honest).
- `renderProgressTrackBox` (progress-render.ts): runs on every default mount (proved by core-honest).
- `render` (progress-render.ts): runs on every default mount (proved by core-honest).
- `progressPercent` (progress-model.ts): runs on every default mount (proved by core-honest).
