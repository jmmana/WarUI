# war-rating

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `pack` (rating-locale.ts): runs on every default mount (proved by core-honest).
- `parentOf` (rating-region.ts): runs on every default mount (proved by core-honest).
- `handleLocaleChange` (rating-base-locale.ts): runs on every default mount (proved by core-honest).
- `syncCatalog` (rating-base-locale.ts): runs on every default mount (proved by core-honest).
- `effectiveDensity` (rating-base-theme.ts): runs on every default mount (proved by core-honest).
- `watchIcon` (rating-base-icon.ts): runs on every default mount (proved by core-honest).
- `scale` (rating-base-api.ts): runs on every default mount (proved by core-honest).
- `interactive` (rating-base-api.ts): runs on every default mount (proved by core-honest).
- `valueText` (rating-base-interaction.ts): runs on every default mount (proved by core-honest).
- `render` (rating-base-render.ts): runs on every default mount (proved by core-honest).
- `connectedCallback` (war-rating.ts): runs on every default mount (proved by core-honest).
- `disconnectedCallback` (war-rating.ts): runs on every default mount (proved by core-honest).
- `willUpdate` (war-rating.ts): runs on every default mount (proved by core-honest).
- `updated` (war-rating.ts): runs on every default mount (proved by core-honest).
