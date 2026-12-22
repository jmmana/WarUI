---
'@warlockcode/warui': patch
---

`war-data-list` and `war-data-view` load less code up front. In `war-data-list` the `dataSource`/`dataProvider` request code loads when one is set, so the first call of the source and its `dataRequest` event come once that code has arrived, not in the same task; drag and drop works once the drag code arrives. In `war-data-view` the row animation code loads with `transition`. The `full` entries need no wait.
