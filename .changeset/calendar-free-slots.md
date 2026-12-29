---
'@warlockcode/warui': minor
---

`WarCalendar` can show free time and offer it; without the new options nothing changes.

- `freeBusy` draws a strip per resource (busy, tentative, free, unavailable); with `privacy: 'busy-only'` no title reaches the page. `freeBusyData` takes precomputed blocks.
- `getAvailableSlots()` returns the free slots that pass every rule, and `showSlots()` shows them.
- `suggestions` offers the nearest valid times when a move is refused; `suggestionAccepted`.
- Time no resource is available for is shaded on the grid.
- The texts of free time can be replaced with `messages`; long slot searches give the page its turn back.
- In a calendar that uses rules or sets `loadField`, `addEvent` and `updateEvent` refuse a load that is not a positive number.
- On a touch screen an event is dragged after resting a finger on it for half a second; before that the page scrolls as usual.
