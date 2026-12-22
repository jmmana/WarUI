---
'@warlockcode/warui': patch
---

war-pagination: the data source code loads once `dataSource` is set, so the first `dataSource` call and its `load` event come after that code has arrived (the pager shows loading meanwhile). The `full` entry needs no wait.
