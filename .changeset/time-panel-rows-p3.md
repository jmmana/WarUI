---
'@warlockcode/warui': minor
---

Time entry of `war-date-time-picker`:

- New `closeOnTimeSelect` (off by default): the popup closes after a time slot or the last time column is picked.
- `timePanelLayout` (`side`, `stacked`, `tabs`, `auto`) with `layoutBreakpoint`.
- `showFooter`, `okLabel`, `cancelLabel` and the event `war-draft-change`.
- `clearTarget="timeOnly"` keeps the date when a single date and time value is cleared. Ranges, several dates and the other modes are cleared whole.
- In the slot list, the slot closest to the typed time is marked.
- With `clampDisabled`, `defaultTime` is kept inside the time limits and one pick raises one `war-value-change`.

Fixed:

- With `clampDisabled`, a time outside the limits could move to the day before or after the picked one. It now moves to the nearest allowed time of the same day.
- With `commitMode="confirm"`, a picked day takes `defaultTime` and follows `preserveTimeOnDateChange`, as without confirmation.
