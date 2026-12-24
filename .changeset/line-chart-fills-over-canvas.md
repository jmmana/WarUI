---
'@warlockcode/warui': patch
---

`war-line-chart`: with a canvas renderer, a fill with `layer: 'above'` is drawn above the lines, as in SVG. The warning for a negative `spread` now says what happens: the lower bound ends above the upper one. Only `compute` takes the size of a negative spread.
