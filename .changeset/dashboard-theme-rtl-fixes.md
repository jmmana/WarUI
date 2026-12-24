---
'@warlockcode/warui': patch
---

`war-dashboard-layout`: the gap tokens move the panels, and `gap` or
`transitionDuration`, when set, win over their tokens. `handleVisibility:
'focus'` hides the handles until a panel has focus, removed panel tokens go
away, and a `tileClass` that returns `false` or throws adds no class. A
right-to-left dashboard is mirrored and pointer moves follow. `theme` and an
ancestor `data-war-theme` or `data-theme` recolour a page that defines no
colour tokens, whatever the system colour scheme.
