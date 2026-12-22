---
'@warlockcode/warui': patch
---

`war-cascading-select`: the code of `loadData`, `remoteSearch` and `resolveValue` loads on demand. `war-loaderror` is now also sent when that code cannot be loaded, and the next call tries again.
