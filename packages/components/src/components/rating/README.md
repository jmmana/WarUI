# war-rating

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `subscribeRatingConfig` (rating-config.ts): runs on every default mount (proved by core-honest).
- `ratingProviderValues` (rating-config.ts): runs on every default mount (proved by core-honest).
- `normalizeTag` (rating-locale.ts): runs on every default mount (proved by core-honest).
- `candidateTags` (rating-locale.ts): runs on every default mount (proved by core-honest).
- `subscribeLocales` (rating-locale.ts): runs on every default mount (proved by core-honest).
- `lookupTemplate` (rating-locale.ts): runs on every default mount (proved by core-honest).
- `regionDensity` (rating-region.ts): runs on every default mount (proved by core-honest).
- `resolvedLocale` (rating-base-locale.ts): runs on every default mount (proved by core-honest).
- `resolvedDirection` (rating-base-locale.ts): runs on every default mount (proved by core-honest).
- `resolvedRespectReducedMotion` (rating-base-locale.ts): runs on every default mount (proved by core-honest).
- `message` (rating-base-locale.ts): runs on every default mount (proved by core-honest).
- `num` (rating-base-locale.ts): runs on every default mount (proved by core-honest).
- `syncHostAttrs` (rating-base-theme.ts): runs on every default mount (proved by core-honest).
- `motionReduced` (rating-base-theme.ts): runs on every default mount (proved by core-honest).
- `syncTheme` (rating-base-theme.ts): runs on every default mount (proved by core-honest).
- `refreshIcon` (rating-base-icon.ts): runs on every default mount (proved by core-honest).
- `getValue` (rating-base-api.ts): runs on every default mount (proved by core-honest).
- `customLabel` (rating-base-interaction.ts): runs on every default mount (proved by core-honest).
- `groupName` (rating-base-interaction.ts): runs on every default mount (proved by core-honest).
- `handleAccessibleName` (rating-base-render.ts): runs on every default mount (proved by core-honest).
- `renderGlyph` (rating-base-render.ts): runs on every default mount (proved by core-honest).
- `renderItems` (rating-base-render.ts): runs on every default mount (proved by core-honest).
- `normalizeMax` (rating-value.ts): runs on every default mount (proved by core-honest).
- `stepOf` (rating-value.ts): runs on every default mount (proved by core-honest).
- `normalizeValue` (rating-value.ts): runs on every default mount (proved by core-honest).
- `normalizeTooltips` (rating-value.ts): runs on every default mount (proved by core-honest).
- `tooltipFor` (rating-value.ts): runs on every default mount (proved by core-honest).
