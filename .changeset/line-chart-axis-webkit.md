---
'@warlockcode/warui': patch
---

`war-line-chart`: the category axis writes only the labels it shows. It kept an empty placeholder for every category, which froze WebKit for seconds on large series (200,000 points: 8.5 s to 0.2 s).
