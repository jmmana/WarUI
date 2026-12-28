---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-property-grid`: `resetToDefault`, `revertToOriginal`, `showResetButton`,
`showRevertButton`, `resetShortcut` (`Control+Shift+Backspace`) and
`war-property-revert`. Without the new options a changed row looks as before.
The focus now stays on the row after its reset button is used.

`resetAll` takes `target` and `confirm`; `confirmReset` asks before it, also
from the toolbar button. `war-grid-reset` follows `resetAll` and that button.
`modifiedFilter`, `setModifiedFilter` and `war-filter-change` show changed rows
only.

`showCategoryBadges`, `categoryBadgeMode`, `resetCategory` and
`war-category-reset`; `nonDefaultIndicator`, `dirtyIndicator` and
`indicatorRenderer`, with the tokens `--war-pg-nondefault-color` and
`--war-pg-dirty-color`.

`equals` on a descriptor, `typeComparers`, `defaultComparer` and
`floatTolerance` decide when two values count as the same.

A computed default also gets `defaultContext`; `refreshDefaults()` computes
them again and `war-defaults-change` lists those that moved. Resetting several
properties at once uses the defaults as they are after the reset.

`propagateModifiedState` marks the parents of modified properties,
`resetToDefault(path, { deep: true })` resets a whole subtree and
`getDirtyPaths({ includeAncestors: true })` lists the parents too.

`getChanges()`, `getNonDefaultValues()` and `applyPatch()` export the changes
and take them back.

`resetMode: 'unset'` takes the key away on reset, a missing key shows its
default, and `isExplicitlySet()`, `nullMeansDefault` and
`showExplicitDefaults` tell the three states apart.

A list as the edited value draws a row per item instead of failing.

`resettable` and `excludeFromResetAll` protect properties,
`war-before-reset` can veto a reset or take paths out, and
`war-reset-result` and `getResetResult()` say what happened.

Category resets and `resetAll` are named in the undo history, and
`undoable: false` leaves no step.

A reset of an object with something protected inside writes the rest and lists
what it left in `skipped`.

`inlineDiff` shows what a changed row held before, against the original or the
default (`diffAgainst`); `diffFormatter` writes it. Passwords stay masked.

`showChangeSummary` lists every pending change, at the bottom, at the side or
in a popover; `getChangeSummary()` returns the same as data.

With several objects a row marks a partial state and says on how many it is
modified; `isNonDefault` takes `mode`, and `getDirtyPaths` takes `perObject`.

`updateSource(data, { policy })` takes new data without losing the edits:
where both sides changed it raises `war-conflict`, marks the row with both
values, and `getConflicts()` and `resolveConflict()` settle it.

`replaceData(data)` binds other data behind a cancelable
`war-before-data-replace`; with `guardUnsavedChanges` it asks to save, discard
or cancel, and the page warns before closing while there are changes.
