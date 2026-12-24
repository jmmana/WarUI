---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-property-grid` history: `history` also takes `true` or `false`, `history.keyboard` sets the undo and redo keys, `history.showToolbar` draws their buttons, `getHistoryLength()` counts the steps, `war-history-evicted` tells the steps dropped, and the change events carry `targets` (and `war-value-change` its `source`).

Changed since 2.1.0-rc.1: `history.limit: 0` now keeps every step (it used to keep none); turn history off with `history: false` or `history.enabled: false`. The undo and redo keys go on to the page when there is no step. Turning history off drops the steps already taken. `aria-keyshortcuts` names the keys of the platform.
