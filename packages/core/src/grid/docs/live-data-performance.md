# Streaming performance (GRID-A03-F26)

`createAsyncTransactions` provides `applyTransactionAsync`, `asyncTransactionWaitMillis` and `getPerformanceStats`. `createFrameMeter` measures real frames. The docs demo (`GRID-A03-F26`) combines them with `createCellFlasher` over a hand-windowed list.

## Performance budgets (targets, not results)

- 50 frames per second or more at 100,000 rows and 1,000 updates per second.
- Memory stable over a 5-minute run: pending changes are bounded by distinct row ids (updates of one id coalesce), and each flash is released when it expires.
- Scrolling stays responsive during updates: batches are applied once per `asyncTransactionWaitMillis`, not once per update.

## `getPerformanceStats`

`transactionsQueued`, `batchesApplied`, `rowsChanged`, `droppedRows`, `pendingRows`, `lastBatchMs`, `maxBatchMs`, `meanBatchMs`, `deferredWhileHidden`. A hidden tab only queues; the pending set stays bounded and one batch applies on return. When `maxPendingRows` is exceeded the oldest pending changes are dropped and reported through `onDropped` and `droppedRows`.

## Methodology and reference hardware

No reference-hardware result has been recorded yet, and this document makes no performance claim. To measure: open the demo with the default load, leave it for 5 minutes, and record the FPS, worst frame and batch timings from the metrics panel, together with the browser, CPU and memory of the machine. Use the browser memory profiler to compare heap size at minute 1 and minute 5. Publish the numbers with that hardware description before the budgets are called met. The unit test `soak` simulates 5 minutes of 1,000 updates per second and checks that the queue stays bounded; it verifies the queue logic, not rendering speed.

## Accessibility

The metrics panel is `aria-live="off"`; flash announcements are not wired in the demo, so nothing is announced under load. The list region is a focusable scroller, so keyboard navigation stays available.
