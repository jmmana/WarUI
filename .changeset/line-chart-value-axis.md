---
'@warlockcode/warui': minor
---

`war-line-chart` value axes get `type` (`log` with `logBase`, `symlog` with `symlogConstant`),
`nice`, `padding`, `softMin`, `softMax`, `tickInterval`, `tickValues`, `tickSize`, `minorTicks`,
`minorGrid`, `stripes`, `zeroLine`, `reverse` and `title`; `xAxis` gets `title`. A `min` above
`max` is now swapped. The code downloads only when one of these options is set.
