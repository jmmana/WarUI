---
'@warlockcode/warui': minor
---

Time entry of `war-date-time-picker`:

- New `closeOnTimeSelect` (off by default): the popup closes after a time slot or the last time column is picked.
- `timePanelLayout` (`side`, `stacked`, `tabs`, `auto`) with `layoutBreakpoint`.
- `showFooter`, `okLabel`, `cancelLabel` and the event `war-draft-change`.
- `clearTarget="timeOnly"` keeps the date when a date and time value is cleared.
- In the slot list, the slot closest to the typed time is marked.
- With `clampDisabled`, `defaultTime` is kept inside the time limits.
