---
'@warlockcode/warui': minor
---

`war-data-view` saved views (DATA-A12 F16): `savedViews.menu` draws a keyboard-operable view menu into an element of the app, with a "(modified)" mark, save, revert, rename, default and delete with a question; names are unique whatever their case (`confirmOverwrite`); the store may answer later: what is saved meanwhile goes on top of its list, and nothing is stored while its load fails. On mount a shared link or URL state comes first, then the persisted state, then the default view. The menu texts are `views.*` messages.

Changed since 2.0.0:

- A view saved under an existing name in another case replaces it, where it used to add a second one.
