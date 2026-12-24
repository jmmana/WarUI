---
'@warlockcode/warui': minor
'@warlockcode/warui-core': patch
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-property-grid` sorting: `getSortMode()`, `setSortMode()`, a cancelable `war-sort-mode-changing`, a `sorting` property (`direction`, `categoryMode`, `unorderedPlacement`, `uncategorized`, `locale`, `collator`, `key`, `comparator`, `categoryComparator`), `sortMode: 'custom'`, `refreshSort()`, a direction button in the toolbar and a `war-sort-error` event. Published names and defaults do not change. Also `sorting.childMode` and `descriptor.childSortMode` for nested rows, `sorting.announce` and `sorting.announcement`, and category headings that keep their place during a search. Also `sorting.categories` (a category sorted its own way) and `sorting.declarationOrder` (whose key order counts with several objects).

Screen readers: `aria-sort` on a column header that is read and not drawn, `aria-rowindex`, `aria-rowcount`, `aria-posinset` and `aria-setsize`, and the number of edited objects in the name of the grid. Labels that differ only in case keep their declared order.
