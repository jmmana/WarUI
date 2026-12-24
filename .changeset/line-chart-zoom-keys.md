---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
---

`war-line-chart` with `zoom`: `+` and `-` zoom and Shift with an arrow pans on
the focused plot (`zoom.keyboard` changes the keys, or gives the plain arrows,
Home and End to panning). `war-zoom-limit` reports a range limit, which is also
announced. `ariaLabelViewport` replaces the announced text. The focused plot of
a zoomable keyboard chart now has `role="application"` and lists its keys.
