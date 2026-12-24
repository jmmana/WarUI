---
'@warlockcode/warui': patch
'@warlockcode/warui-core': patch
---

`war-date-time-picker`: `value-format="month"`, `"quarter"` and `"year"` write `yyyy-MM`, `{ quarter, start, end }` and `yyyy` in those modes; after a colon, a pattern, `date` or `timestamp` sets how days are written, also for `week`. Without them the values are as before.
