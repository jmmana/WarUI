---
"@warlockcode/warui": patch
---

War data view: `virtualization` now works with `layout="grid"`. Each line of cards is one virtual row, so the scroll height matches the whole list; the first card on screen stays in view when the number of columns changes, and a `layout-change` event reports `{ columns, rowHeight, rows }`. Give `virtualization.itemHeight` the height of your cards.
