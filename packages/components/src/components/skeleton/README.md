# war-skeleton

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `hasSkeletonOverride` (skeleton-i18n.ts): runs on every default mount (proved by core-honest).
- `subscribeSkeletonLocales` (skeleton-i18n.ts): runs on every default mount (proved by core-honest).
- `sharedSheetFor` (skeleton-styles.ts): runs on every default mount (proved by core-honest).
- `adoptSharedSheet` (skeleton-styles.ts): runs on every default mount (proved by core-honest).
- `fromAttribute` (skeleton-converters.ts): runs on every default mount (proved by core-honest).
- `toAttribute` (skeleton-converters.ts): runs on every default mount (proved by core-honest).
- `ancestorsOf` (skeleton-theme.ts): runs on every default mount (proved by core-honest).
- `resolveSkeletonTheme` (skeleton-theme.ts): runs on every default mount (proved by core-honest).
- `providerValue` (skeleton-theme.ts): runs on every default mount (proved by core-honest).
- `inheritedDensity` (skeleton-theme.ts): runs on every default mount (proved by core-honest).
- `radiusValue` (skeleton-theme.ts): runs on every default mount (proved by core-honest).
- `sanitizeColor` (skeleton-theme.ts): runs on every default mount (proved by core-honest).
- `resolvedDirection` (skeleton-base-locale.ts): runs on every default mount (proved by core-honest).
- `loadingText` (skeleton-base-locale.ts): runs on every default mount (proved by core-honest).
- `getVariant` (skeleton-base-model.ts): runs on every default mount (proved by core-honest).
- `getLineCount` (skeleton-base-model.ts): runs on every default mount (proved by core-honest).
- `hasContent` (skeleton-base-model.ts): runs on every default mount (proved by core-honest).
- `effectiveFadeDuration` (skeleton-base-model.ts): runs on every default mount (proved by core-honest).
- `resolvedTheme` (skeleton-base-theme.ts): runs on every default mount (proved by core-honest).
- `resolvedDensity` (skeleton-base-theme.ts): runs on every default mount (proved by core-honest).
- `syncVisuals` (skeleton-base-theme.ts): runs on every default mount (proved by core-honest).
- `watchTheme` (skeleton-base-theme.ts): runs on every default mount (proved by core-honest).
- `checkAccessibility` (skeleton-base-diagnostics.ts): runs on every default mount (proved by core-honest).
- `reconcile` (skeleton-base-reveal.ts): runs on every default mount (proved by core-honest).
- `createRenderRoot` (war-skeleton.ts): runs on every default mount (proved by core-honest).
- `requestUpdate` (war-skeleton.ts): runs on every default mount (proved by core-honest).
- `sanitizeMs` (skeleton-loading.ts): runs on every default mount (proved by core-honest).
- `sanitizeCount` (skeleton-loading.ts): runs on every default mount (proved by core-honest).
- `sanitizeLength` (skeleton-loading.ts): runs on every default mount (proved by core-honest).
- `sanitizeRatio` (skeleton-loading.ts): runs on every default mount (proved by core-honest).
- `sanitizeBound` (skeleton-loading.ts): runs on every default mount (proved by core-honest).
- `sanitizeGap` (skeleton-loading.ts): runs on every default mount (proved by core-honest).
- `parseLineWidths` (skeleton-loading.ts): runs on every default mount (proved by core-honest).
- `findFocusable` (skeleton-loading.ts): runs on every default mount (proved by core-honest).
