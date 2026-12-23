---
'@warlockcode/warui': patch
'@warlockcode/warui-react': patch
'@warlockcode/warui-angular': patch
'@warlockcode/warui-vue': patch
---

war-line-chart: marker shapes, symbols, sizes and per-point looks download only when asked for, so the first load is smaller. A server render without `line-chart/full` draws these markers once their code loads, as it already does with curves.
