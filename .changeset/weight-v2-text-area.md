---
'@warlockcode/warui': major
---

`war-text-area` optional members load on demand and are now async. Use `await el.<member>()`:

- `getShortcutReference()`, `describeChanges()`, `getEventOrderReference()`, `saveVersion()`, `restoreVersion()`, `addAnnotation()`, `exportFile()`, `applyRemoteChange()` now return a Promise.
- The `itemState` getter is now `await el.getItemState()`.
- The `keyboardAlternatives` getter is now `await el.getKeyboardAlternatives()`.
