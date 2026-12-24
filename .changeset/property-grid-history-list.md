---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-property-grid` history list and merging: `history.autoGroupCompound`, `history.mergeWindowMs` and `historyMerge` on a property, `oldValues` in `war-change` and `war-value-change`, `getHistory()`, `history.labelFormatter`, `history.showPanel`, `goTo(index)`, `history.revealOnUndo`, `history.focusOnUndo` and `history.highlightDuration`.

The entries in `war-history-branch-discarded` are now frozen and also have `kind`, `index` and `changes`.

A first click on a slider whose row was not active yet is no longer lost.
