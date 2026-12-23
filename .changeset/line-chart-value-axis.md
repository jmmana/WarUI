---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
---

`war-line-chart` value axes get `type` (`log` with `logBase`, `symlog` with `symlogConstant`),
`nice`, `padding`, `softMin`, `softMax`, `reverse`, `tickInterval` (with `tickOffset` and
`maxTickCount`), `tickValues` (with `extendToTicks`), `tickSize` and `tickStyle`, `line`,
`minorTicks`, `minorGrid`, `stripes`, `zeroLine`, `grid.emphasize` and `title` (text, or subtitle,
alignment, offset and rotation); `xAxis` gets `title`, `tickSize`, `tickStyle` and `line`. Axis
titles are part of the chart's accessible description. A log axis leaves values at or below 0 as
gaps by default (`nonPositive`: `drop`, `clamp` or `error`) and thins very many decades. A hard
`min` or `max` wins over data that lies wholly beyond it. A `min` above `max` is now swapped. Colour stops of thresholds
and gradients follow the axis mapping. The code downloads only when one of these options is set.
