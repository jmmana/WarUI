---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
---

Time columns of `war-date-time-picker`:

- `hourCycle="auto"` follows the locale.
- `openWhenReadonly` lets a readonly picker open; picks stay blocked.
- In time mode the text input is a combobox and `value-change` also carries `hours`, `minutes` and `stepOverflow`.
- Columns open on the selected cell, are one tab stop each, and typed digits choose the value.
- The column keyboard, clock and stepper now load with the component; no registration call is needed.
- A console warning for milliseconds without seconds and for a `minuteStep` that does not divide 60.

Changed since 2.0.0:

- With `snapTypedToStep="nearest"`, typed text now follows `stepRounding` `floor` or `ceil`; before it was ignored.
- The input of the time mode has the role `combobox`; tests that look for a textbox must change.
- A typed digit in a column now chooses the value; before it only moved the focus.

Fix: with only the date-time-picker component imported, the time columns ignored the arrow, page, Home and End keys and typed digits, and `time-view="clock"` or `"stepper"` showed columns. Versions 2.0.0 and 2.1.0-rc.1 have the same fault unless `registerWarDateTimePickerTimePanel()` is called.
