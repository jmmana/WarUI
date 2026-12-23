---
'@warlockcode/warui': patch
---

`war-sparkline` loads its tooltip, canvas painting and `play()` sound when they are first used, so the first tooltip or canvas frame can appear a moment later.
