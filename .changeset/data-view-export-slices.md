---
'@warlockcode/warui': patch
---

`war-data-view` (DATA-A12 F21, F13): `exportDataAsync` writes JSON and XLSX in slices that let the page draw and take input, with the same file as before. A restore with `restoreFocus` now focuses the row also when a virtual view draws it a few frames later.
