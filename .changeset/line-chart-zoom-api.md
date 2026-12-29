---
'@warlockcode/warui': minor
---

`war-line-chart` gains `setViewport()`, `getViewport()`, `zoomBy()`, `panBy()`, `fitTo()`, `zoom.controlled` and `zoom.defaultViewport`. These methods are on the element from the start: calls made before the first render, or before the zoom code has loaded, wait and then run in order.
