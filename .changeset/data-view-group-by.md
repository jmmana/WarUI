---
'@warlockcode/warui': patch
---

`war-data-view`: `groupBy` groups again when only the component entry (or a React, Vue or Angular wrapper) is loaded, and in bundled builds; before it showed an empty list. Rows show ungrouped while the grouping code downloads, and stay so if it cannot.
