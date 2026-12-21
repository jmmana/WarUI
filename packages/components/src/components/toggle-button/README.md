# war-toggle-button

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `closestAcross` (toggle-button-visual.ts): runs on every default mount (proved by core-honest).
- `inheritedDensity` (toggle-button-visual.ts): runs on every default mount (proved by core-honest).
- `visualStyles` (toggle-button-visual.ts): runs on every default mount (proved by core-honest).
- `textOfIds` (toggle-button-a11y.ts): runs on every default mount (proved by core-honest).
- `toAttribute` (toggle-button-converters.ts): runs on every default mount (proved by core-honest).
- `pressed` (toggle-button-base-value-properties.ts): runs on every default mount (proved by core-honest).
- `value` (toggle-button-base-value-properties.ts): runs on every default mount (proved by core-honest).
- `announceState` (toggle-button-base-announce.ts): runs on every default mount (proved by core-honest).
- `warnUnlabelled` (toggle-button-base-announce.ts): runs on every default mount (proved by core-honest).
- `renderBody` (toggle-button-base-render.ts): runs on every default mount (proved by core-honest).
- `isWarUITestMode` (toggle-button-intl.ts): runs on every default mount (proved by core-honest).
