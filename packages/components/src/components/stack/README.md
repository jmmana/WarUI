# war-stack

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `subscribeStackLocales` (stack-i18n.ts): runs on every default mount (proved by core-honest).
- `themeColors` (stack-theme-rules.ts): runs on every default mount (proved by core-honest).
- `normalizeAxis` (stack-layout-values.ts): runs on every default mount (proved by core-honest).
- `normalizeGap` (stack-layout-values.ts): runs on every default mount (proved by core-honest).
- `gapCss` (stack-layout-values.ts): runs on every default mount (proved by core-honest).
- `normalizeLength` (stack-layout-values.ts): runs on every default mount (proved by core-honest).
- `normalizeRatio` (stack-layout-values.ts): runs on every default mount (proved by core-honest).
- `parseResponsive` (stack-layout-values.ts): runs on every default mount (proved by core-honest).
- `resolveBreakpoints` (stack-layout-values.ts): runs on every default mount (proved by core-honest).
- `pickResponsive` (stack-layout-values.ts): runs on every default mount (proved by core-honest).
- `alignCss` (stack-alignment.ts): runs on every default mount (proved by core-honest).
- `normalizeAlign` (stack-alignment.ts): runs on every default mount (proved by core-honest).
- `normalizeJustify` (stack-alignment.ts): runs on every default mount (proved by core-honest).
- `normalizeAlignContent` (stack-alignment.ts): runs on every default mount (proved by core-honest).
- `normalizePadding` (stack-appearance.ts): runs on every default mount (proved by core-honest).
- `isEmptyItem` (stack-items.ts): runs on every default mount (proved by core-honest).
- `syncContainer` (stack-base-observers.ts): runs on every default mount (proved by core-honest).
- `syncLayoutObserver` (stack-base-observers.ts): runs on every default mount (proved by core-honest).
- `watchLocaleChanges` (stack-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `watchViewport` (stack-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `watchContent` (stack-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `watchAncestors` (stack-base-lifecycle.ts): runs on every default mount (proved by core-honest).
- `visibleItems` (stack-base-items.ts): runs on every default mount (proved by core-honest).
- `getItemCount` (stack-base-items.ts): runs on every default mount (proved by core-honest).
- `getVariant` (stack-base-items.ts): runs on every default mount (proved by core-honest).
- `getDividerInset` (stack-base-items.ts): runs on every default mount (proved by core-honest).
- `hasDivider` (stack-base-items.ts): runs on every default mount (proved by core-honest).
- `renderedDividers` (stack-base-dividers.ts): runs on every default mount (proved by core-honest).
- `measureDividers` (stack-base-dividers.ts): runs on every default mount (proved by core-honest).
- `markDividers` (stack-base-dividers.ts): runs on every default mount (proved by core-honest).
- `ancestorElements` (stack-base-theme.ts): runs on every default mount (proved by core-honest).
- `scopedTheme` (stack-base-theme.ts): runs on every default mount (proved by core-honest).
- `getDensity` (stack-base-theme.ts): runs on every default mount (proved by core-honest).
- `hasOwnGap` (stack-base-theme.ts): runs on every default mount (proved by core-honest).
- `gapValue` (stack-base-theme.ts): runs on every default mount (proved by core-honest).
- `boxed` (stack-base-theme.ts): runs on every default mount (proved by core-honest).
- `paddingValue` (stack-base-theme.ts): runs on every default mount (proved by core-honest).
- `getAccessibility` (stack-base-locale.ts): runs on every default mount (proved by core-honest).
- `getAxis` (stack-base-layout.ts): runs on every default mount (proved by core-honest).
- `getGap` (stack-base-layout.ts): runs on every default mount (proved by core-honest).
- `getGaps` (stack-base-layout.ts): runs on every default mount (proved by core-honest).
- `getAlign` (stack-base-layout.ts): runs on every default mount (proved by core-honest).
- `getJustify` (stack-base-layout.ts): runs on every default mount (proved by core-honest).
- `getAlignContent` (stack-base-layout.ts): runs on every default mount (proved by core-honest).
- `getBreakpoints` (stack-base-layout.ts): runs on every default mount (proved by core-honest).
- `getWrap` (stack-base-layout.ts): runs on every default mount (proved by core-honest).
- `buildBaseStyles` (stack-base-render.ts): runs on every default mount (proved by core-honest).
- `containerClasses` (stack-base-render.ts): runs on every default mount (proved by core-honest).
- `containerStyles` (stack-base-render.ts): runs on every default mount (proved by core-honest).
- `renderDividers` (stack-base-render.ts): runs on every default mount (proved by core-honest).
- `renderStatus` (stack-base-render.ts): runs on every default mount (proved by core-honest).
