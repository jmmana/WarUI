---
'@warlockcode/warui': minor
---

`war-dashboard-layout`:

- New tokens for border width, header gap, drag opacity, handle stroke, subtitle size and opacity and the radius while focused; `dashboardTokenReference` lists every token.
- `resizeHandles` adds right and bottom edge handles.
- A `data-drag-handle` in a custom header is focusable, and Space or Enter on it picks the panel up.
- Compact and spacious density follow `--war-dash-density-scale` with the same sizes as before.
- Fixed: with `cssLayer`, the colours of a forced or custom theme stayed after the theme changed.
