---
"@warlockcode/warui": minor
---

War data view: with `virtualization.itemSize: 'dynamic'` the drawn rows are now measured without being asked, when they appear and when they change size, and each new height is reported in an `item-measured` event. What is on screen stays in place, also when the width changes.
