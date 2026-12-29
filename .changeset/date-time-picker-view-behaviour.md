---
'@warlockcode/warui': patch
'@warlockcode/warui-core': patch
---

`war-date-time-picker`, month, quarter, year and decade views:

- Fixed: the previous and next buttons stop at `min` and `max` in these views too, not only in the day view.
- Fixed: a `maxView` finer than `minView` now uses `minView` for both, with a warning. Before, both went back to their defaults.
- Fixed: drilling down keeps the month and day of month you were on, clamped to the length of the month, and focuses that cell.
- The `war-navigation` event of the buttons and of `navigate()` also gives `start` and `end`, the first and last day of the new window.
