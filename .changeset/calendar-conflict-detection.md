---
'@warlockcode/warui': minor
---

`WarCalendar` finds scheduling conflicts when asked to; without the new options nothing changes and nothing more is downloaded.

- `conflictDetection: { enabled, scope }` marks events that overlap on a resource in the visible range and fires `conflictsdetected`. `checkConflicts(range?)` returns a promise of the list: of that range, or of every event held (a recurring series only in the visible range, and sources that load by range only what they have loaded for it).
- `conflictIndicator` and `conflictTooltip` control the mark: a class, `data-conflict`, a `!` sign, and a text with the ids and times of the other events, as the description of the event and as a tooltip on hover and focus. That text is English; `conflictTooltip` replaces it.
- `resources[].capacity` and `loadField` allow several events at once, `getResourceLoad()` reports the load and `capacityexceeded` fires above it.
