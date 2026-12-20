# war-grid-group-panel

The core is an empty shell: the panel and its drag, touch and keyboard behaviour load from `features/grid.ts` when `grid` is set, so the panel renders one microtask after that.

Server rendering and a first paint with no flash (when `grid` is set before the element connects) need `@warlockcode/warui/components/grid-group-panel/full.js`, which provides the panel synchronously.
