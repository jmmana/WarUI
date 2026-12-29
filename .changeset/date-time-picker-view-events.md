---
'@warlockcode/warui': minor
---

`war-date-time-picker`, views:

- `currentView` can be set. A picker with it set stays on that view: a title click, a drill or a key raise `war-current-view-change` and the page decides. `undefined` gives the view back.
- New events `war-current-view-change` and `war-active-date-change`.
- `war-view-change` also gives `from`, `to` and `activeDate`; `view`, `previousView` and `reason` stay.
