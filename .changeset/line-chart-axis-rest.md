---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-line-chart` axes: `minTickSpacing`, `overflow: 'clamp'`, `padding` per end in shares or pixels
(also on log axes), `baseline`, `stripes` with `colors`, `startIndex` and `opacity`,
`labels.logNotation` and `showMinorLabels`, `colorLink`, `keepWhenEmpty`, `xAxis.reverse` and
`xAxis.labels.overflow`, `maxWidth`, `maxLines` and `autoSkip`. New event
`war-axis-domain-change`. The second axis now uses `y2Axis.labels` (not `yAxis.labels`) for its
ticks and values, turned category labels get the margin they need, `grid.color` and
`grid.layer: 'above'` take effect, and an unknown `series.axis` falls back to the first axis.

Each value axis is now read as one image with its name and range ("Y axis, Revenue, 0 to 1,000").
