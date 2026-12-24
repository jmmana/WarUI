---
'@warlockcode/warui': patch
'@warlockcode/warui-core': patch
---

`war-date-time-picker` keyboard fixes: `focus()` reaches the grid of an inline calendar without a field; a month or year step in segments keeps the day valid; `typeToJump` ignores accents, cycles on a repeated letter, works in month and year views, uses Escape only to forget what was typed and no longer moves to the limit for a year outside it.

On the first opening of the popup from the keyboard the focus now reaches the calendar, also while the panel is still loading.
