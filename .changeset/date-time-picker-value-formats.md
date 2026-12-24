---
'@warlockcode/warui': patch
---

war-date-time-picker: `valueFormat` takes `iso`, `date` and `timestamp` for a single date (they were read as token patterns, so `iso` gave the text "iso"), and `getValue()` with `selection="multiple"` returns the list of values, `[]` when empty, instead of `null`. `date` and `timestamp` are midnight of the selected day on this machine, whatever `timeZone` says.
