## Auto-height layout (GRID-A25-F12)

`createAutoHeightLayout({ layout, rowCount, rowHeight, headerHeight, emptyHeight,
fixedHeight, rowThreshold, onHeightChange })` computes the height of a grid that
grows with its rows. In `'auto-height'` the height is the header plus
`rowCount * rowHeight`, so the grid has no inner vertical scrollbar and the page
scrolls. `isVirtualized()` is false: every row renders. With zero rows the body
uses `emptyHeight` (default 96px) so the empty state fits.

`setRowCount` (pass the current page size when paginated), `setRowHeight`,
`setBodyHeight` (a measured height for wrapped or variable rows) and
`setLayout` update the layout. Each real change emits `heightchange`
(`{ height, previous, layout, rowCount }`) synchronously, so the height is
current within the same frame. `applyTo(element)` writes `height`, keeps
`overflow-x: auto` so wide columns still scroll horizontally, and dispatches a
`heightchange` DOM event. Switching to `'fixed'` restores the fixed height and
virtualization.

Above `rowThreshold` (default 100) development mode warns once per crossing
because all rows render, and `getBanner()` returns a suggestion to use a fixed
height or a cap. `getAriaRowCount()` returns all rows plus the header row.
Renderers keep the header sticky relative to the page scroller and scroll the
page (not an inner container) to keep the focused cell visible.
