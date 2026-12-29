---
'@warlockcode/warui': minor
---

`war-line-chart` gains `zoom.rangeInputs`, `zoom.rangePresets`, `zoom.navigator`, `zoom.pinch`, `zoom.pan.touchFingers`, `zoom.mode`, `zoom.pan.mode`, `zoom.axisHoverMode`, `zoom.wheel.modifierAxis` `zoomable` on an axis and `yAxis.autoRescale`.

A zoom of the value axis also zooms `y2`, unless `y2Axis.zoomable` is false. With `axisHoverMode`, a gated wheel zooms the axis under the pointer once the gate is open. Range fields, presets and navigator labels use `xAxis.timeZone` when it is set.
