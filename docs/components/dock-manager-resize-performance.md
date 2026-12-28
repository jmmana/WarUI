# war-dock-manager: resize performance

## Budgets

| Measure                                               | Budget                                                                    |
| ----------------------------------------------------- | ------------------------------------------------------------------------- |
| Live drag with 40 panes (5 by 8)                      | at least 50 frames per second                                             |
| Live drag with 100 panes (10 by 10), layout and style | under 4 ms per frame                                                      |
| Size writes during a drag                             | at most one per animation frame                                           |
| `war-pane-content-resize`                             | once per pane, `paneContentResizeDebounce` (100 ms) after the last change |

## Reference hardware

AMD Ryzen 7 2700X (8 cores, 16 threads), 60 GB of memory, Linux, headless Chromium. The dock is 1600 by 900 pixels and its panes hold text only.

On a busy, shared machine of this kind, three runs gave:

| Panes | Frames per second (idle page) | Layout and style per frame | Script per frame |
| ----- | ----------------------------- | -------------------------- | ---------------- |
| 40    | 56.7 to 58.3 (60.6 to 61.0)   | 0.8 to 0.9 ms              | 0.6 to 0.7 ms    |
| 100   | 59.1 to 59.3 (60.1 to 60.9)   | 1.0 to 1.2 ms              | 0.8 to 0.9 ms    |

## Benchmark

After the packages are built:

```sh
node tools/bench/check-dock-resize.mjs
```

It drags a splitter once per frame, prints the frame rate next to that of the idle page, and fails when a budget in `tools/bench/dock-resize-budget.json` is missed.

## Choosing a resize mode

- `live` (the default): panes follow the pointer. Use it for text, forms and tables of moderate size.
- `ghost`: only a line follows the pointer and the panes change on release. Use it when one layout of a pane's content takes more than a few milliseconds, such as large grids, maps or embedded frames.
- Redraw charts and canvases on `war-pane-content-resize`, not on `war-resize`.
