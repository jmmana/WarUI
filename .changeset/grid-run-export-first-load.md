---
'@warlockcode/warui': patch
---

`war-grid` first load is smaller: the registered export formats used by `runExport` (HTML among them) download on the first export. `exportData`, `exportCsv` and `exportXlsx` are unchanged.
