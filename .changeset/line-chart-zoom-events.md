---
'@warlockcode/warui': minor
---

Line chart: a zoom or pan gesture now sends `war-viewport-change-start` and `war-viewport-change-end` around its changes, at most one change a frame; `zoom.events.debounceMs` delays the end.
