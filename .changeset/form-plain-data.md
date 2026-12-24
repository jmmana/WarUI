---
'@warlockcode/warui': patch
---

war-form no longer reads a file, blob, map, set or class instance by its keys: replacing one makes the form dirty, the changed values hold the object itself, an instance given as initialValues is copied instead of written into, and a validator no longer freezes the app's own objects.
