---
'@warlockcode/warui': patch
---

`war-data-view`: with `groupBy` set, rows are no longer drawn ungrouped and then pushed down by the headers. The first draw waits for the grouping code, and a list already on screen keeps its rows until the groups are ready.
