## Date editor (GRID-A14-F12)

`createDateEditor({ format, locale, min, max, valueType, disabledDates,
firstDayOfWeek, allowNull, twoDigitYear })` is the model of a date cell editor
(`editor: 'date'`). `parse(text)` reads typed text with the token pattern
(default: the locale short date, such as `dd/MM/yyyy` for `en-GB`) and returns
`{ ok: true, value, iso }` or `{ ok: false, code, message }`. Codes: `empty`,
`invalid`, `impossible` (February 29 in a non-leap year), `min`, `max` and
`disabled`. A refused date is never committed.

Two-digit years are accepted and expanded with `twoDigitYear` (pivot 70 by
default, or `{ strategy: 'reject' }`). An empty input commits `null` only with
`allowNull`.

## Storage without timezone shifts

`valueType: 'iso'` (default) stores `YYYY-MM-DD`. `valueType: 'date'` stores a
`Date` at local midnight, and it is read back with local getters, so the
calendar day never moves, also around daylight-saving changes. All day
arithmetic uses UTC calendar dates. `min` and `max` are inclusive.

## Calendar

`getMonth(year, month, selectedIso)` returns six weeks of days with `label`,
`disabled`, `today` and `selected`. `moveFocus(iso, key, shift)` implements the
keyboard: arrows move by day and week, PageUp and PageDown by month (Shift by
year, the day is clamped), Home and End to the week edges. `isOpenKey` detects
Alt+ArrowDown.

Render the calendar as a dialog containing `role=grid`. Use `getDayAria` for
each day: full date `aria-label`, `aria-disabled` for disabled days,
`aria-current="date"` for today and `aria-selected`. Keep one roving tab stop,
show errors in a `role=alert` element linked with `aria-invalid`.
