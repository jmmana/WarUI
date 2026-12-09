---
'@warlockcode/warui-core': minor
---

`<war-grid>`: `addEventListener` on a `WarGridElement` types the detail of the grid's events (`WarGridEventMap`, `WarGridBeforeCellEditDetail`), so `event.detail` needs no cast in TypeScript.
