---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
---

`war-line-chart`: `zoom` and `viewport` on the x axis, off until set. The mouse
wheel zooms around the cursor, a sideways trackpad pans, and "Reset zoom", a
double click, `0`, Escape or `resetZoom()` restore the window. Events
`war-viewport-change` and `war-zoom-reset`. The code downloads only when `zoom`
or `viewport` is used.
