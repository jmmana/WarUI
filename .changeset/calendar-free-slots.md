---
'@warlockcode/warui': minor
---

`WarCalendar` can show free time and offer it; without the new options nothing changes.

- `freeBusy` draws a strip per resource (busy, tentative, free, unavailable); with `privacy: 'busy-only'` no title reaches the page. `freeBusyData` takes precomputed blocks.
- `getAvailableSlots()` returns the free slots that pass every rule, and `showSlots()` shows them.
- `suggestions` offers the nearest valid times when a move is refused; `suggestionAccepted`.
- Time no resource is available for is shaded on the grid.
