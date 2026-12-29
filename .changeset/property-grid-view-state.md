---
'@warlockcode/warui': minor
---

`war-property-grid`: `getState()` now carries the whole view (open headings and
objects, name width, search text and scroll) and `setState(state, { merge })`
takes it back, also before the first rows.
