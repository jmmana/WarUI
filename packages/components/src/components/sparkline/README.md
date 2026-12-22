# war-sparkline

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `computeDescription` (sparkline-render-parts.ts): runs on every default mount (proved by core-honest).
- `renderEmptyState` (sparkline-render-parts.ts): runs on every default mount (proved by core-honest).
- `renderTooltip` (sparkline-render-parts.ts): runs on every default mount (proved by core-honest).
- `usesCanvas` (sparkline-render.ts): runs on every default mount (proved by core-honest).
- `renderShapes` (sparkline-render.ts): runs on every default mount (proved by core-honest).
- `renderActive` (sparkline-render.ts): runs on every default mount (proved by core-honest).
- `labelFor` (sparkline-render.ts): runs on every default mount (proved by core-honest).
- `renderTrend` (sparkline-render.ts): runs on every default mount (proved by core-honest).
- `renderPlotGraphic` (sparkline-render.ts): runs on every default mount (proved by core-honest).
- `render` (sparkline-render.ts): runs on every default mount (proved by core-honest).
- `draw` (sparkline-shapes.ts): runs on every default mount (proved by core-honest).
- `problem` (sparkline-tooltip.ts): runs on every default mount (proved by core-honest).
- `fitTip` (sparkline-tooltip.ts): runs on every default mount (proved by core-honest).
- `resolvedLocale` (sparkline-locale.ts): runs on every default mount (proved by core-honest).
- `text` (sparkline-locale.ts): runs on every default mount (proved by core-honest).
- `unsubscribe` (sparkline-stream.ts): runs on every default mount (proved by core-honest).
- `subscribeSource` (sparkline-stream.ts): runs on every default mount (proved by core-honest).
- `resume` (sparkline-stream.ts): runs on every default mount (proved by core-honest).
- `resolvedTheme` (sparkline-theme.ts): runs on every default mount (proved by core-honest).
- `applyTokens` (sparkline-theme.ts): runs on every default mount (proved by core-honest).
- `getSeriesPoints` (sparkline-scene.ts): runs on every default mount (proved by core-honest).
- `resolveSeriesStyle` (sparkline-scene.ts): runs on every default mount (proved by core-honest).
- `createModel` (sparkline-scene.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (sparkline-scene.ts): runs on every default mount (proved by core-honest).
- `unsubscribe` (sparkline-base-behavior-1.ts): runs on every default mount (proved by core-honest).
- `fitTip` (sparkline-base-behavior-2.ts): runs on every default mount (proved by core-honest).
- `applyTokens` (sparkline-base-behavior-2.ts): runs on every default mount (proved by core-honest).
- `readPoints` (sparkline-core-part-1.ts): runs on every default mount (proved by core-honest).
- `fillMissing` (sparkline-core-part-1.ts): runs on every default mount (proved by core-honest).
