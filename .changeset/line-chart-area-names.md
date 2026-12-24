---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

Line chart fills take the names of their specification: `type: 'range'` with `lowKey` and `highKey`, `intervals`, `linkedTo`, `area.fillTo`, `aboveColor`, `belowColor`, `gapMode`, `xRange`, `zones`, `plot.fillLayer`, `crosshair.enabled`, `a11y.forcedColorsFallback`, `a11y.highContrast` and `defaults.area.opacity`. Fills now say in text what they show: range, baseline, pair, crossings and, for the new number `threshold` and `compute` bands, the side and the formula.

A gradient `angle` keeps its 2.0.0 meaning (90, top to bottom, by default). With the new `gradient.units`, it is clockwise from bottom to top (0), and the default is 180.
