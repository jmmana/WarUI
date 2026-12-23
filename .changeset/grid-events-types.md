---
'@warlockcode/warui-core': patch
---

Fixed: an app that checks library types (`skipLibCheck: false`) failed to compile on the grid
export declarations, which import `createGridEvents` from a declaration file that left it out.
