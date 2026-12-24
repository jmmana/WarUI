---
'@warlockcode/warui': patch
---

`war-data-view` state, persistence, CSV, export scope and clipboard (DATA-A12 F01-F04, F06, F08):

- the state carries `schemaVersion` and the columns' order, width and visibility; new `column.hidden` and `stateOptions.strictSlices`; `setState` announces "View restored";
- a view kept in web storage is back before the first drawing; a corrupt entry is removed and reported; with storage switched off it is kept in memory;
- `war-before-export` and `war-before-copy` carry the headers and rows, which a listener may change; exports and copies are announced; `all` and `selection` keep the sort;
- copying needs a user gesture, falls back to the copy command without the Clipboard API, reports `war-copy-error`, and quotes values with tabs or line breaks.
