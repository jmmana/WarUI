---
'@warlockcode/warui': minor
---

`war-date-time-picker`: `emit-partial-range="false"` keeps a range with only a start out of events and output; in date mode the range output follows `value-format` and a range that arrives reversed is swapped; in week mode `value-format="week"` reads and writes `{ week, start, end }` with the ISO week.
