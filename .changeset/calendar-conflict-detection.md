---
'@warlockcode/warui': minor
---

`WarCalendar` finds scheduling conflicts when asked to; without the new options nothing changes and nothing more is downloaded.

- `conflictDetection: { enabled, scope }` marks events that overlap on a resource and fires `conflictsdetected`. `checkConflicts()` returns a promise of the list.
- `conflictIndicator` and `conflictTooltip` control the mark: a class, `data-conflict` and a `!` sign that names the other events.
- `resources[].capacity` and `loadField` allow several events at once, `getResourceLoad()` reports the load and `capacityexceeded` fires above it.
