---
'@warlockcode/warui': minor
'@warlockcode/warui-core': patch
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-property-grid` sorting: `getSortMode()`, `setSortMode()`, a cancelable `war-sort-mode-changing`, a `sorting` property (`direction`, `categoryMode`, `unorderedPlacement`, `uncategorized`, `locale`, `collator`, `key`, `comparator`, `categoryComparator`), `sortMode: 'custom'`, `refreshSort()`, a direction button in the toolbar and a `war-sort-error` event. Published names and defaults do not change. Also `sorting.childMode` and `descriptor.childSortMode` for nested rows, `sorting.announce` and `sorting.announcement`, and category headings that keep their place during a search. Also `sorting.categories` (a category sorted its own way) and `sorting.declarationOrder` (whose key order counts with several objects).

Screen readers: `aria-sort` on a column header that is read and not drawn, `aria-rowindex`, `aria-rowcount`, `aria-posinset` and `aria-setsize`, and the number of edited objects in the name of the grid. Labels that differ only in case keep their declared order.

Also `sorting.toolbarModes`, one toolbar button per mode, with the buttons as one tab stop; `sorting.uncategorized` takes `flatTop` and `flatBottom`, and the group without a category is now called Misc (Varios in Spanish; 2.1.0-rc.1 shows Other) and goes last by default. The message key `propertyGridOther` is the same.

`selectedProperty`, `war-selection-change` and `sorting.scrollSelected`; the focus follows its row when the order changes. `addProperty()`, `removeProperty()` and `war-properties-change`.

Pinned properties (`sorting.pinned`, `sorting.pinScope`, `sorting.allowUserPinning`, a row menu and `war-pin-change`) and `sorting.autoResort`: by default a row waits for its editor to close before it moves.

`getState()`, `setState()`, `sorting.persistState` with `sorting.persistKey` (localStorage, off by default) and `war-state-restored`.

`virtualization` draws only the rows in view; labels are collated once per parent and locale, and a comparator that takes over 200 ms warns in dev mode.

`selectedProperty` is written in `pathSyntax`, so a key with a dot reads back. `addProperty()` and `removeProperty()` report only what happened: neither works inside a transaction, `removeProperty()` goes through `war-change` and copies like any edit and does not work with a `store`, and neither is an undo step.
