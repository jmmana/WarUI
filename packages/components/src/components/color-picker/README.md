# war-color-picker

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `clamp` (color.ts): runs on every default mount (proved by core-honest).
- `normalize` (color.ts): runs on every default mount (proved by core-honest).
- `constructor` (war-color-picker-base-formats.ts): runs on every default mount (proved by core-honest).
- `modalLike` (war-color-picker-base-value.ts): runs on every default mount (proved by core-honest).
- `confirming` (war-color-picker-base-value.ts): runs on every default mount (proved by core-honest).
- `alphaEnabled` (war-color-picker-base-value.ts): runs on every default mount (proved by core-honest).
- `setColor` (war-color-picker-base-value.ts): runs on every default mount (proved by core-honest).
- `move` (war-color-picker-base-gestures.ts): runs on every default mount (proved by core-honest).
- `syncInput` (war-color-picker-base-panel.ts): runs on every default mount (proved by core-honest).
- `panel` (war-color-picker-base-panel.ts): runs on every default mount (proved by core-honest).
- `ratio` (war-color-picker-base-render.ts): runs on every default mount (proved by core-honest).
- `paint` (war-color-picker-base-render.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (war-color-picker.ts): runs on every default mount (proved by core-honest).
- `updated` (war-color-picker.ts): runs on every default mount (proved by core-honest).
- `connectedCallback` (war-color-picker.ts): runs on every default mount (proved by core-honest).
