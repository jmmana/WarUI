---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
---

`war-date-time-picker`, month, quarter, year and decade views:

- Fixed: the arrow keys follow the columns that are drawn. In the month view Up and Down moved three months in a grid of four, so the focus went diagonally.
- Home and End go to the first and last cell of the row.
- Ctrl+ArrowUp goes one view up with any keyboard pattern, unless a key binding has that chord.
- New `monthColumns` (`month-columns`): 3 or 4 (default) columns of months.
- `monthFormat="narrow"`; such a cell is still named with the whole month.
