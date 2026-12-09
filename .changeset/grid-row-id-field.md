---
'@warlockcode/warui-core': patch
---

`<war-grid>`: without a `getRowId`, rows are known by their `id` field when every row has a distinct one, so selection, `rowId` in events and pending changes follow a row through a refreshed or reordered `rowData`. Rows without ids keep position ids. `grouping` and `treeData` now read `gridOptions.getRowId` too.
