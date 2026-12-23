---
'@warlockcode/warui': minor
---

`war-data-view` editing closes gaps against its specification.

- A commit now waits for a `validators.*.validate` that returns a promise, as it does for `asyncValidator`; before, the value was applied without its answer. Both receive an `AbortSignal` that aborts when a newer check starts.
- New options, all off by default: `editing.compareByValue` (equal dates and objects are no change), `editing.confirmDiscard` (ask before a changed popup or form is dropped) and `reorderOptions.chooseTransferTarget` (Shift + the transfer key picks the target view).
- The form panel says when several items are selected and has a way back to the list.
- A new item on a paged or virtualized list is brought into view.
- Entries of the batch error summary open their field, and `scrollToKey()` focuses the item.
