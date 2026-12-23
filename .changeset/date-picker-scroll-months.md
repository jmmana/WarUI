---
'@warlockcode/warui': minor
---

`war-date-time-picker` in date mode with `scroll-mode`: the month list starts at the `min` month and stops at the `max` month, `virtualize` now keeps only the months in the window in the DOM, `scrollToMonth()` and the arrow keys reach months outside the list when there is no limit that way, and a popup opens on the selected month every time.
