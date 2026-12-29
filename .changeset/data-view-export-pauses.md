---
'@warlockcode/warui': patch
---

Data view: sorting and selecting in a large view is far faster with row selection on, because the shown order is read once per render instead of once per row. A large export also holds the page for less time.
