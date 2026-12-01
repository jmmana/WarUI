# Dashboard layout: row height, aspect ratio, auto height

Pure, framework-free helpers for DASH-A01-F10 to F12. They are not yet wired
into a grid model; the host passes in the geometry.

## Row height modes (F10)

- `rowHeightMode: 'fixed'` uses `rowHeight` pixels and never reads `rowRatio`.
- `rowHeightMode: 'ratio'` uses `baseUnitWidth * rowRatio`.
- `baseUnitWidth = (containerWidth - gapX * (columns - 1)) / sum(fr)`. Without
  `tracks`, each column is 1 fr. With fr tracks the base unit is one fr.
- The result is never below `minRowHeight` (1px), so a 0-width container or a
  tiny ratio is clamped.
- With `rowRatio` 1 and `gapX === gapY`, a 1x1 item is square.
- `createFrameScheduler` runs geometry recalculation at most once per
  animation frame, with the latest width.

## Aspect ratio lock (F11)

`resolveAspect` derives `h` from `w`. The pixel width is
`w*unit + (w-1)*gapX`. The ideal row count is
`(pixelWidth / ratio + gapY) / (rowHeight + gapY)`, rounded by `nearest`,
`up` or `down`. Then `minH`/`maxH` apply and, if h changed, `w` is recomputed.
`aspectRatio` is a number or `'W:H'`. Invalid ratios are ignored with a
warning. `aspectRatio` wins over `autoHeight` with a warning. Ratio-mode rows
work by passing the resolved `rowHeight`. The `unit` is the base column width,
so spans are assumed uniform.

## Auto-sized rows (F12)

`computeAutoHeight` returns the smallest `h` with
`h*rowHeight + (h-1)*gapY >= contentHeight`, clamped to `minH`/`maxH`.
`overflow` is true when content exceeds `maxH`; the host should make the item
scrollable, focusable and labelled.

`createAutoHeightController` lifecycle:

1. The host registers items and feeds `measure(id, contentHeight)` from a
   ResizeObserver on the inner content element (not the item box).
2. Measurements are debounced and batched. One flush emits `itemMeasured`
   `{ id, contentHeight, h }` per item, then a single `onResolve` call with
   every changed item.
3. Measurements arriving during those callbacks, or within 0.5px of the last
   value, are ignored, so engine-driven height changes do not loop.
4. `null`/`undefined` heights (hidden items, server rendering) are ignored and
   `h` stays at its declared value. Call `remeasure(id)` after an item becomes
   visible or its content loads.