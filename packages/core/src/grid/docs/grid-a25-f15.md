## Correct sizing in hidden containers and tabs (GRID-A25-F15)

`createHiddenLayout(element, { autoMeasure, autoSizeColumns, onAutoSize,
onLayoutReady, onViewportChange })` defers column sizing while the grid
has no size. A zero width or height (display:none, the `hidden` attribute,
a closed `details`, `content-visibility: hidden`) is detected by measuring.
Resize and intersection observers, plus `toggle` events of ancestor
`details` elements, trigger a coalesced re-measure.

At the first non-zero size `onAutoSize` runs exactly once (when
`autoSizeColumns` is not false), then `onLayoutReady` is called and a
`layoutready` DOM event is dispatched on the element, once. Later
hide, resize and reveal cycles only call `onViewportChange`. Reads of an
unchanged size are skipped, so a hidden grid is not measured repeatedly.

With `autoMeasure: false` nothing is observed and `refreshLayout()` is the
manual fallback. The controller never moves focus; the tab panel keeps its
`aria-labelledby`.

Troubleshooting for third-party tab libraries: if a library hides panels with
an unusual method that changes neither size nor `details`, call
`refreshLayout()` after switching tabs.
