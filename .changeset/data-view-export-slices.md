---
'@warlockcode/warui': patch
---

`war-data-view` (DATA-A12 F21, F11, F13):

- `exportDataAsync` writes JSON and XLSX in slices that let the page draw and take input.
- XLSX cells carry `xml:space="preserve"` only when the text starts or ends with a space, so the sheet validates against the OOXML schema.
- A restore with `restoreFocus` now focuses the row also when a virtual view draws it a few frames later.
- With `a11y`, `aria-rowindex` and `aria-rowcount` count the header row of the grid.
