---
'@warlockcode/warui': major
---

`war-select` optional tree members load on demand and are now async. Use `await el.<member>()`:

- `expandAll()`, `collapseAll()`, `revealValue()`, `getTreeValue()` now return a Promise.
