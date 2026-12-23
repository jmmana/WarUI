---
'@warlockcode/warui': patch
---

`war-bar-chart`, `war-diagram`, `war-funnel-chart` and `war-gauge` no longer throw when rendered on a server: their SVG `<title>` elements keep the accessible name in the browser and in the server markup.
