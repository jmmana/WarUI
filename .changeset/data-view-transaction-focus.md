---
'@warlockcode/warui': patch
---

`war-data-view`: the focused row survives data changes better. A virtual list keeps it where it was seen when rows are added or removed above it (`scrollAnchor: 'focused'`), `focusItem` scrolls a virtual list to a row that was not drawn, the focus still moves to the next row after the list had redrawn the focused one, and removing the focused item is announced.
