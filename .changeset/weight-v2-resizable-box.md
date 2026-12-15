---
'@warlockcode/warui': major
---

resizable-box.clearSavedSize() is now async: use `await el.clearSavedSize()`.
resizable-box: a saved size (`storageKey`) is restored once the storage feature has loaded, so await `el.updateComplete` before reading it.
