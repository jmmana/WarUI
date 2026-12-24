---
'@warlockcode/warui': patch
---

`war-date-time-picker`: `hide()`, `close()` and the panel buttons now fire `war-before-close` once per close instead of twice, so cancelling it really keeps the popup open and counting closes is right. The mobile sheet now reports the same reason on `war-close` as the popup.
