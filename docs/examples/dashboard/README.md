# Dashboard layout examples: F19, F20, F21

Live examples for DASH-A01-F19..F21 (issue #263, parent epic #85). Each file exports `mount(root)` and uses only `@warlockcode/warui-core` dashboard modules.

## F19 Static (pinned) items: `static-items.ts`

API: `item.static`, `item.locked`, `normalizeStaticItems`, `moveWithStatics`, `isUserMovable`.

- `static`: an obstacle. It never moves or resizes during push, compaction or overlap resolution. Other items compact around it, and a move requested onto it jumps to the first free position past it (push mode) or follows `blockBehavior` (block mode). Its move commands are disabled and announced; the UI should set `aria-roledescription="pinned widget"`.
- `locked`: only refuses direct user moves. It is not an obstacle and can still be displaced by pushes or compaction.
- Static items outside the grid are normalized once at load (with a warning) and then frozen. Overlapping static items are kept as they are, and a warning is logged.

## F20 Dense packing: `dense-packing.ts`

API: `packItems`, `occupancy`, `packing: 'none' | 'dense'`, `autoPlace`, optional `x`/`y`.

- Explicit items (both `x` and `y`) are placed first and never relocated. Auto items are placed in input order at the first (y, x) slot that fits, scanning rows top to bottom and columns from the start edge.
- `dense` restarts every scan at (0, 0) and fills holes. `none` is sequential: each scan starts at the previous auto item's slot.
- Reading-order caveat: the final (y, x) order may differ from input order. Use `focusOrder` for reading and focus order, and do not assume it matches the logical order.

## F21 Bounded grid: `bounded-grid.ts`

API: `maxRows`, `rowOverflow: 'reject' | 'scroll'`, `moveBounded`, `resizeBounded`, `addBounded`, `normalizeMaxRows`, `viewportSize`, `capacity`.

- `reject`: a change that leaves any moved or added item with `y + h > maxRows` is rolled back atomically (the input is returned unchanged) and a `changeRejected` payload with `reason: 'maxRows'` is returned. Announce it with `describeRejection`.
- `scroll`: the layout is unconstrained. The container height is exactly `maxRows` rows plus the gaps between them, and the container is keyboard focusable (`tabIndex = 0`).
- Initial layouts over the cap are normalized with a warning (items move up; items taller than the cap shrink). Overlaps this may create are reported, not resolved.
- autoHeight: route auto-height growth through `resizeBounded`. In reject mode growth beyond the cap is rejected and the item keeps its previous height.