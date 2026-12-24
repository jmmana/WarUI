---
'@warlockcode/warui': minor
---

`war-data-view` paging takes more names of the specification: `paging.onLoadMore`, `paging.onScrollToItemFailed`, `scrollRestoration.onRestore`, `loadingIndicator` and `itemKey`. `paging.onLoadError` is now also called when a page of the pager fails, `refresh()` reloads the page of `paging.load`, and `selectWhere()` counts only what stayed selected in single mode. `dataSource` also accepts an object with `load`, `loadCursor` or `resolveKey` and no `query`; those become the `paging` loaders, and reading `dataSource` then gives `undefined`.
