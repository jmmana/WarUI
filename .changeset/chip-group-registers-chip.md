---
'@warlockcode/warui': patch
---

`war-chip-group` with `items` (and its recent chips) draws working chips when the app imports only
the group: it registers `war-chip` itself.

Clearing a filter bar of chips drawn from `items` no longer brings one of the values back.
