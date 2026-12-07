## Multiple ranges (GRID-A12-F03)

`createMultiRangeSelection(api, { rangeSelection: { enabled, multiple,
maxRanges }, platform, onRangeChange, onRangeChangeEnd, onRangeWarning,
onAnnounce, onAddModeChange })` keeps several disjoint cell ranges.
`pointerDown(cell, { ctrlKey, metaKey })`, `pointerMove(cell)` and
`pointerUp()` drive it. Holding Ctrl (Cmd on macOS) adds a range, a plain press
replaces the selection. A Ctrl+click on an already selected cell starts a new
range and deselects nothing. With `multiple: false` Ctrl also replaces.

`getSelectedRanges()` returns ranges in creation order. `addRange(range)` adds
one programmatically. Identical ranges and ranges contained in another are
kept. `getOverlapCount(row, column)` tells how many ranges contain a cell, so a
renderer can tint overlaps darker.

`maxRanges` (default 100) drops the oldest range when exceeded and calls
`onRangeWarning({ code: 'max-ranges', dropped, maxRanges })`.

Shift+F8 (`handleKey`) toggles add mode, so plain presses add ranges.
`isAddMode()` feeds a status bar indicator. `onAnnounce` receives polite
text: "2 ranges selected", "Add mode on". The ranges have the same shape as
the single range controller, so `createClipboardCopy` accepts the controller
and blocks copies that are not one rectangle.
