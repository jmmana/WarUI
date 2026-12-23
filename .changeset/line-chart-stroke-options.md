---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
---

`war-line-chart` gets stroke options: a chart-level `stroke` property, `setSeriesState()` with the
`war-series-state-change` event, `accessibility.autoDashPatterns`, series `extendFirstStep` and
`extendLastStep`, and in `stroke` gap bridging (`maxGap`, `gapBridgeStyle`), threshold sides and
reference line, labelled bands, `dashScaleWithWidth` and a flow speed and direction with a pause
button.

Visible changes:

- The default line cap is now `butt` (it was `round`).
- The width, cap and join set per series are now applied; the stylesheet used to override them.
- `stepMiddle` plateaus now reach half an interval beyond the first and the last points.

Also fixed: a server-rendered chart that uses stroke options, curves or areas no longer throws while
hydrating, and a series whose code fails to download draws a plain line.
