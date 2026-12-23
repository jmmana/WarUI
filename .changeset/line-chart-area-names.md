---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
---

Line chart fills take the names of their specification: `type: 'range'` with `lowKey` and `highKey`, `intervals`, `linkedTo`, `area.fillTo`, `aboveColor`, `belowColor`, `gapMode`, `xRange`, `zones`, `plot.fillLayer`, `crosshair.enabled`, `a11y.forcedColorsFallback`, `a11y.highContrast` and `defaults.area.opacity`. Fills now say in text what they show: range, baseline, pair, crossings, threshold side and formula.

A gradient `angle` is now clockwise from bottom to top (0); the default is 180. A gap of a filled series reads "No data" instead of a dash.
