---
'@warlockcode/warui': minor
---

`WarCalendar` has time rules; without the new options nothing changes.

- `bufferBefore`, `bufferAfter`, `bufferOverlap` and `showBuffers`, also per event and resource.
- `resources[].availability` with `availabilityConstraint`, and `blackouts` that can repeat.
- `lockMode` honours `extendedProps.locked`; `isEventLocked()`, and `updateEvent()` and `removeEvent()` take `{ force: true }`.
- `minNotice`, `maxHorizon` and `resources[].rules`; `clampDuration` stops a resize at a duration limit instead of refusing it.
