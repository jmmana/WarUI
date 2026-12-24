---
'@warlockcode/warui': minor
---

`war-data-view` state, persistence, CSV, export scope and clipboard (DATA-A12 F01-F04, F06, F08):

- the state carries `schemaVersion` and the columns' order, width and visibility; new `column.hidden` (presentation, not access control: the data is still in the page) and `stateOptions.strictSlices`; `setState` announces "View restored";
- a state from a link, a URL, a store or `setState` may hide a column and show one a state hid, but a column the app hides shows only when `validation.allowedColumns` lists it, and may set only a plain CSS length as width;
- a view kept in web storage is back before the first drawing; a corrupt entry is removed and reported; with storage switched off it is kept in memory. New `persistence.columns` (off by default) also keeps the columns that differ from the app's;
- `war-before-export` and `war-before-copy` carry the headers and rows, which a listener may change; exports and copies are announced; new `ignoreSort` option;
- the browser decides whether a `copySelection()` call may write, as before; `clipboard.requireGesture` (off by default) rejects one made without a gesture;
- copying falls back to the copy command without the Clipboard API and reports `war-copy-error` when nothing was copied; a refused write still rejects.

Changed since 2.0.0:

- `scope: 'all'` and `'selection'` (exports and copy) now follow the current sort. `ignoreSort: true` in `exportData`, `exportDataAsync`, `copySelection` or `stateOptions.clipboard` gives the 2.0.0 order.
- A copied value with a tab, a line break or a leading quote is now quoted; 2.0.0 turned tabs and line breaks into spaces. For those spaces, replace them in the `war-before-copy` rows. A value that starts with a quote is always quoted now: the old text is not possible.
