---
'@warlockcode/warui': patch
---

`war-data-view`: persisted group expansion, the group-by panel, the index bar, tree rows (also lazy), detail panels, server-side groups, virtualized groups and grouped export of local groups now work when an app imports only the component, including bundled builds. Their code arrives with `groupOptions`, `groupBy`, `treeData`, `detail` or `groupDataSource`, or on the first call of their methods. `indexBar.skipEmpty: false` lets the arrow keys stop on letters with no group.
