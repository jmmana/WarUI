---
'@warlockcode/warui': patch
---

`war-data-view` `selectionOptions` gains `rangeOrder`, `selectAllScope`, `renderSelectAllBanner`, `renderCheckbox`, `renderBulkBar`, `disabledBehavior` and `batchSelectionEvents`; `showSelectAll` now takes effect; a non-selectable item's checkbox is disabled and titled with its reason. An "all matching" selection survives an equal filter passed again, and the controlled-selection warnings cost nothing outside development mode.
