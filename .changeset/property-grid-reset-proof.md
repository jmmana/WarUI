---
'@warlockcode/warui': patch
---

`war-property-grid`: `resetCategory` reports every read-only property and every
property without a default as skipped, also when nothing changed in it, and the
changed-rows filter no longer keeps a row the focus has left.
