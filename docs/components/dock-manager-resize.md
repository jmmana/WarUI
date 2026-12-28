# war-dock-manager: resizing behaviour

Splits, sizes and splitter options are part of the `layout` object. Each option has a live example (`DOCK-A02-F01` to `F26`). Budgets and resize mode advice are in [resize performance](dock-manager-resize-performance.md).

## Sizes

- A `size` of `'240px'` keeps its pixels; `'%'` values and plain weights share the rest.
- Weights and percentages are normalised: they do not have to add up to 1 or 100.
- When pixel panes are larger than the split, those that are not fixed shrink in proportion, down to their `minSize`.
- When every pane is in pixels and they are smaller than the split, the last one that is not fixed takes the rest. Fixed panes keep their size even then.
- When the minimums do not fit, the split scrolls, or clips with `minOverflow: 'clip'`.
- With `snapIncrement`, the pane at the far end from `snapIncrementOrigin` takes the remainder.

## Splitters

- A disabled splitter leaves the Tab order. With `focusableWhenDisabled` it stays and is announced as disabled.
- Keyboard resizing is always live, also in `ghost` mode.
- A held key resizes on every repeat, and each step sends its own `war-resize-end`.
- A split has no direction of its own: it follows the `dir` of the dock. Sizes, `aria-valuenow`, snap percentages and collapse targets count from the logical start.
- `equalize` shares the space between the panes that are not fixed or collapsed, as far as their limits allow.

## Events and vetoes

- `war-before-resize` and the other before-events are synchronous: a listener that answers later cannot refuse. Ask first, then call `setSizes`.
- In `ghost` mode the veto is asked on release.
- In `push` mode, dragging back does not restore pushed panes unless the split sets `restoreOnReverse`.
- To tell screen reader users about a resize, write a short text into your own polite live region on `war-resize-end`.

## Linked splitters

- Splitters with the same `linkGroup`, in splits of the same orientation, move together.
- `linkUnit` sets how the position is counted: `'percent'` of each split (default) or `'pixels'` from its start edge.
- One group has one unit: the first splitter in layout order that sets `linkUnit` decides, and a different value elsewhere warns once.
- The limits of all members apply. With no position in common the group does not move, and one warning says so.
- In pixels, when splits change width the group takes the position of its first splitter, within the limits of all.
- A splitter beside a collapsed pane is left out until the pane is back.

## Saved layouts

- `saveSizes` matches panes by node id; with duplicate ids the first one counts. `restoreSizes` does not move the focus.
- A call made before the element is connected runs once it is.
- `validateLayout` reads schema version 1. Another version is rejected with `unsupported-version`. Unknown properties are warnings, or errors with `strict`.
