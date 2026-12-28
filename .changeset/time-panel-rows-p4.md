---
'@warlockcode/warui': minor
---

Time entry of `war-date-time-picker`:

- `loopColumns`, `snapScroll` and `snapSelects` for the time columns. A loop column holds one button per value.
- `timeCellTemplate`, `slotTemplate` and `getOptionDescription`; slot contexts also carry `value` and `focused`.
- `mobileMode` and `useNativeInput`; the browser's own field gets `min`, `max` and `step`.
- The CSS variables `--war-time-cell-height`, `--war-time-column-width`, `--war-clock-size` and `--war-time-selected-bg`, and `density="spacious"`.
- Time ranges: `war-range-change` with `start`, `end` and `overnight`, `rangeStartPolicy="keep-duration"`, and the focus moves to the end once the start is taken.
- With `segmentedInput` a single hour digit such as `9` stays in the hour until `:`, Right or the next digit.
- A sheet asked for with `mobileMode` has 44 px time cells.
