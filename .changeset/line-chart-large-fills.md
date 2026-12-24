---
'@warlockcode/warui': patch
---

`war-line-chart`: a large series with `decimation` draws once its code has arrived, instead of first writing every table row and point and then replacing them (200,000 band points: 8.4 s to under 0.3 s on a development Mac). With `decimation: 'minmax'` the line is thinned too, keeping every extreme.
