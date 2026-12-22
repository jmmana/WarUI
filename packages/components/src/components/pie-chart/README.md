# war-pie-chart

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `resolveCleanData` (pie-chart-data.ts): runs on every default mount (proved by core-honest).
- `applyPreparation` (pie-chart-data.ts): runs on every default mount (proved by core-honest).
- `getMarks` (pie-chart-marks.ts): runs on every default mount (proved by core-honest).
- `getLegendEntries` (pie-chart-marks.ts): runs on every default mount (proved by core-honest).
- `shares` (pie-chart-geometry.ts): runs on every default mount (proved by core-honest).
