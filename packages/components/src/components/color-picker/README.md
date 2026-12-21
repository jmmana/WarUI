# war-color-picker

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `parseColor` (color.ts): runs on every default mount (proved by core-honest).
- `renderSliderPanel` (war-color-picker-base-panel.ts): runs on every default mount (proved by core-honest).
- `thumbCss` (war-color-picker-base-render.ts): runs on every default mount (proved by core-honest).
- `renderStyles` (war-color-picker-base-render.ts): runs on every default mount (proved by core-honest).
- `renderPanelBody` (war-color-picker-base-render.ts): runs on every default mount (proved by core-honest).
- `paintCanvas` (war-color-picker-base-render.ts): runs on every default mount (proved by core-honest).
