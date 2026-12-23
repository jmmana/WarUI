---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-line-chart` time axis: `xAxis.type: 'time'` reads Dates, ISO texts and epoch milliseconds
(or `xAxis.parse`), places points in proportion and writes calendar ticks. Options: `timeZone`
and `setTimeZone()`, `timeUnit`, `minUnit`, `maxUnit`, `minTickSpacing`, `tickInterval`,
`weekStart`, `fiscalYearStart`, `dstLabelPolicy`, `labels.format`, `labels.showTimeZone` and
`labels.showOffsetOnAmbiguous`. Its code downloads only for a time axis.
