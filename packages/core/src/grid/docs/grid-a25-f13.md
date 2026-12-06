# Fill-container layout (GRID-A25-F13)

`createFillLayout(element, { layout: 'fill' })` makes a grid host take the
content box of its parent and reports the viewport size to the renderer.

- `layout` is `'fill'` (default) or `'fixed'`. Fixed never measures.
- A `ResizeObserver` watches the element and its parent. Changes are measured
  at most once per animation frame, so resizing needs no manual call and does
  not thrash layout. A DPR change (monitor switch) triggers a measure as well.
- `refreshLayout()` measures now and returns `{ width, height }`. It is
  idempotent: callbacks fire only when size or warnings changed.
- `onViewportChange({ width, height })` tells the renderer to recompute the
  rendered rows. Focus and the active cell are never touched.
- `layoutwarning` is a callback (`onLayoutWarning`) and a DOM event on the
  element with `{ code, message, remediation, width, height }`. Codes:
  `zero-height`, `zero-width` and `overflow`. Each fires once until the
  condition clears (`onLayoutRecovered`).
- `applyStyles: false` leaves width and height to your own CSS.

## Troubleshooting zero-height grids

A percent height needs every ancestor to have a definite height. In a flex
column the grid item needs `flex: 1 1 auto` and `min-height: 0`, otherwise the
item cannot shrink below its content and overflows the parent. The same applies
to `1fr` rows in CSS grid (use `minmax(0, 1fr)`). In an absolute context set
`top`, `bottom`, `left` and `right`. A block parent needs an explicit height.

Announce collapse politely and keep the warning text in a `role="alert"`
region.
