---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
---

`war-gantt-chart`: a canvas renderer for plans with thousands of links (`linkRenderer="canvas"`, `linkRenderBatchSize`), loaded only when used, with the same selection, hover and keys as SVG; `performanceMetrics` reports each painting.

With `linkAvoidBars`, parallel stretches, the short ones beside a bar too, keep `linkSegmentSpacing` apart, and the lines of one bar edge share a trunk. The routing now loads with the first chart that asks for it.

`onViolationsChange` aside, the link callbacks added with these pieces are read when they are called and draw nothing when set.
