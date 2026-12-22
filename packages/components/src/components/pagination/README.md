# war-pagination

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `name` (pagination-render-items.ts): runs on every default mount (proved by core-honest).
- `isOff` (pagination-render-items.ts): runs on every default mount (proved by core-honest).
- `slots` (pagination-render-items.ts): runs on every default mount (proved by core-honest).
- `slotClass` (pagination-render-items.ts): runs on every default mount (proved by core-honest).
- `slotStyle` (pagination-render-items.ts): runs on every default mount (proved by core-honest).
- `renderContent` (pagination-render-items.ts): runs on every default mount (proved by core-honest).
- `computeItemLabel` (pagination-render-items.ts): runs on every default mount (proved by core-honest).
- `renderItem` (pagination-render-items.ts): runs on every default mount (proved by core-honest).
- `clampPage` (pagination-navigation.ts): runs on every default mount (proved by core-honest).
- `getPageRange` (pagination-data.ts): runs on every default mount (proved by core-honest).
- `readUrl` (pagination-loading.ts): runs on every default mount (proved by core-honest).
- `restore` (pagination-loading.ts): runs on every default mount (proved by core-honest).
- `watchSentinel` (pagination-loading.ts): runs on every default mount (proved by core-honest).
- `renderItemList` (pagination-render.ts): runs on every default mount (proved by core-honest).
- `renderLoadError` (pagination-render.ts): runs on every default mount (proved by core-honest).
- `render` (pagination-render.ts): runs on every default mount (proved by core-honest).
- `paginationRange` (pagination-items.ts): runs on every default mount (proved by core-honest).
- `text` (pagination-locale.ts): runs on every default mount (proved by core-honest).
- `loadLocale` (pagination-locale.ts): runs on every default mount (proved by core-honest).
- `announce` (pagination-locale.ts): runs on every default mount (proved by core-honest).
- `firstUpdated` (pagination-lifecycle.ts): runs on every default mount (proved by core-honest).
- `activeBreakpoint` (pagination-state.ts): runs on every default mount (proved by core-honest).
- `unknownTotal` (pagination-state.ts): runs on every default mount (proved by core-honest).
- `rowsPerPage` (pagination-state.ts): runs on every default mount (proved by core-honest).
- `getState` (pagination-state.ts): runs on every default mount (proved by core-honest).
- `getRangeInfo` (pagination-state.ts): runs on every default mount (proved by core-honest).
- `isEmpty` (pagination-state.ts): runs on every default mount (proved by core-honest).
- `pageCount` (pagination-state.ts): runs on every default mount (proved by core-honest).
- `items` (pagination-state.ts): runs on every default mount (proved by core-honest).
- `activeBreakpoint` (pagination-base-state.ts): runs on every default mount (proved by core-honest).
- `unknownTotal` (pagination-base-api.ts): runs on every default mount (proved by core-honest).
- `items` (pagination-base-api.ts): runs on every default mount (proved by core-honest).
