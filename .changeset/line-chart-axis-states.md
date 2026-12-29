---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
---

Line chart axes: `xAxis.bandPadding` sets the slots left free at both ends, `overflow: 'clip'` hides what lies beyond a hard bound, and screen readers are told which values are beyond their axis and which axes are reversed. On a reversed axis the arrow keys now follow the data, and `xAxis.type: 'category'` announces the category of a point first.
