---
'@warlockcode/warui': patch
---

war-menu-bar: the brand and palette theme code loads only when `brand` or `palette` is set. Await `updateComplete` before the first read of `brandReport`, `paletteReport` or `brandTokensCss` (the `full` entry needs no wait).
