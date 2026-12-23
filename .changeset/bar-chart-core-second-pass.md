---
'@warlockcode/warui': patch
---

`war-bar-chart` downloads less at first load. The bar-race motion now loads when `race` is set, so a change of data made before it arrives draws without sliding. The file saving and asset embedding code is no longer part of the first load.
