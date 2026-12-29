---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
---

`war-date-time-picker`, month, quarter, year and decade views. All unset by default:

- `showAdjacentYears={false}` leaves out the year before and after the decade.
- `decadeLabelFormat="range"` writes "2020-2029".
- `quarterLabelFormat` (`short`, `long`, `months`), `showQuarterMonths` and `showQuarterView`, which adds a quarter view between months and years.
- `partialPeriodPolicy` (`clamp`, `disable`) for periods partly outside `min`/`max` in modes `month`, `quarter`, `year` and `decade`.
- `yearWindowAlign` (`decade`, `centered`, `fixed`) and `yearWindowStart`; with them `yearsPerPage` is 4 to 40 and the grid takes 3, 4 or 5 columns.
- Fixed: years before 1 and after 9999 are not shown.
