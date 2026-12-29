---
'@warlockcode/warui-components': patch
'@warlockcode/warui-core': patch
---

`war-dashboard-layout` edit mode fixes:

- A move or resize in progress is cancelled, and nothing is saved, when the dashboard goes to view mode or the panel is locked.
- `revertEdit()` also restores the lock flags, and `isDirty` is false again once the layout is back where it started.
- `setLayout()` applies the `locked`, `static`, `draggable` and `resizable` flags an entry names.
- `toggleLock()` keeps the order of the panels.
- Editable text (`contenteditable`, also empty or `plaintext-only`) never starts a drag.
- Development warnings for an unknown mode and for static panels that overlap.
