# war-data-pager

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `accessibleName` (data-pager-base-description.ts): runs on every default mount (proved by core-honest).
- `accessibleDescription` (data-pager-base-description.ts): runs on every default mount (proved by core-honest).
- `invalid` (data-pager-base-api.ts): runs on every default mount (proved by core-honest).
- `rawIndex` (data-pager-base-paging.ts): runs on every default mount (proved by core-honest).
- `state` (data-pager-base-paging.ts): runs on every default mount (proved by core-honest).
- `syncResetKeys` (data-pager-base-change.ts): runs on every default mount (proved by core-honest).
- `syncPageCorrection` (data-pager-base-change.ts): runs on every default mount (proved by core-honest).
- `syncAnnouncement` (data-pager-base-change.ts): runs on every default mount (proved by core-honest).
- `createPageHandler` (data-pager-base-nav.ts): runs on every default mount (proved by core-honest).
- `renderPageList` (data-pager-base-nav.ts): runs on every default mount (proved by core-honest).
- `renderTotalInfo` (data-pager-base-extras.ts): runs on every default mount (proved by core-honest).
- `renderPageLabel` (data-pager-base-extras.ts): runs on every default mount (proved by core-honest).
- `renderFilteredInfo` (data-pager-base-extras.ts): runs on every default mount (proved by core-honest).
- `renderSpinner` (data-pager-base-extras.ts): runs on every default mount (proved by core-honest).
- `renderProgress` (data-pager-base-extras.ts): runs on every default mount (proved by core-honest).
- `renderSelection` (data-pager-base-extras.ts): runs on every default mount (proved by core-honest).
- `renderUpdated` (data-pager-base-extras.ts): runs on every default mount (proved by core-honest).
- `renderSizeHint` (data-pager-base-extras.ts): runs on every default mount (proved by core-honest).
- `renderExportButtons` (data-pager-base-extras.ts): runs on every default mount (proved by core-honest).
- `renderErrorRetry` (data-pager-base-extras.ts): runs on every default mount (proved by core-honest).
- `getLayoutTokens` (data-pager-base-render.ts): runs on every default mount (proved by core-honest).
- `renderPlaceholder` (data-pager-base-render.ts): runs on every default mount (proved by core-honest).
- `renderSection` (data-pager-base-render.ts): runs on every default mount (proved by core-honest).
- `renderDescriptions` (data-pager-base-render.ts): runs on every default mount (proved by core-honest).
- `observeDataPagerSize` (data-pager-perf.ts): runs on every default mount (proved by core-honest).
- `wholeOr` (paging.ts): runs on every default mount (proved by core-honest).
- `totalOf` (paging.ts): runs on every default mount (proved by core-honest).
- `pageCountOf` (paging.ts): runs on every default mount (proved by core-honest).
- `sizeOptions` (paging.ts): runs on every default mount (proved by core-honest).
