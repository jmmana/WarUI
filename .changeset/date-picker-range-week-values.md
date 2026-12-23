---
'@warlockcode/warui': minor
'@warlockcode/warui-core': patch
---

`war-date-time-picker`: `emit-partial-range="false"` keeps a range with only a start out of events and output; in date mode the range output follows `value-format` and a range that arrives reversed is swapped; in week mode `value-format="week"` reads and writes `{ week, start, end }` with the ISO week, and `value-format="week:dd/MM/yyyy"` writes and reads `start` and `end` in that pattern.

Behaviour change for existing users: in date mode with a `value-format`, the range output (`getRangeOutput()` and the `output` of `war-range-change`) was ISO text and is now written in that format.
