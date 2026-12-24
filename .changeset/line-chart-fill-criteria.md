---
'@warlockcode/warui': patch
---

`war-line-chart` fills: a negative `spread` now counts by its size, as in `compute`, so the lower bound stays under the upper one. On curved series, `war-crossover` reports the crossings of the drawn curves, and the signed regions follow the `tension` of the line.
