# war-grid-system

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `breakpointFor` (grid-system-model.ts): runs on every default mount (proved by core-honest).
- `columnsFor` (grid-system-model.ts): runs on every default mount (proved by core-honest).
- `measure` (grid-system-base-cells.ts): runs on every default mount (proved by core-honest).
- `trackBreakpoint` (grid-system-base-layout.ts): runs on every default mount (proved by core-honest).
- `applyGridStyle` (grid-system-base-layout.ts): runs on every default mount (proved by core-honest).
- `labelVisibleCells` (grid-system-base-layout.ts): runs on every default mount (proved by core-honest).
- `pack` (grid-system-base-layout.ts): runs on every default mount (proved by core-honest).
- `renderDebugBadge` (grid-system-base-render.ts): runs on every default mount (proved by core-honest).
- `renderColumnOverlay` (grid-system-base-render.ts): runs on every default mount (proved by core-honest).
- `renderCellTooltip` (grid-system-base-render.ts): runs on every default mount (proved by core-honest).
- `renderPrintStyle` (grid-system-base-render.ts): runs on every default mount (proved by core-honest).
