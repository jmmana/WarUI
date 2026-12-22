# war-gauge

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `emptyGeometry` (gauge-shapes.ts): runs on every default mount (proved by core-honest).
- `fit` (gauge-base-interaction.ts): runs on every default mount (proved by core-honest).
- `primitiveCount` (gauge-base-canvas.ts): runs on every default mount (proved by core-honest).
- `renderCanvas` (gauge-base-canvas.ts): runs on every default mount (proved by core-honest).
- `activeRenderer` (gauge-base-canvas.ts): runs on every default mount (proved by core-honest).
- `staticLayer` (gauge-base-static-layer.ts): runs on every default mount (proved by core-honest).
- `toRatio` (gauge-core.ts): runs on every default mount (proved by core-honest).
