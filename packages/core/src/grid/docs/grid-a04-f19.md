## Block error state and manual retry (GRID-A04-F19)

With `blockSize` set on a remote grid, a block whose request fails keeps its
rows in the error state while every other block loads and works normally.
`getRemoteRowNode(index).loadState` is `'error'` for those rows, and
`onBlockFailed({ blockIndex, startIndex, endIndex, error })` is called once.

`api.getErrorBands()` returns one band per failed block, in block order, with
`index`, `startIndex`, `endIndex`, `message`, `text`, `retryLabel` and
`role: 'alert'`. A renderer draws a single band spanning the block's rows.
`message` and `text` are plain text: write them with `textContent`, never
as HTML. `errorRowRenderer({ blockIndex, startIndex, endIndex, message })`
returns custom band text and falls back to the default if it throws.

`api.retryBlock(index)` re-requests one failed block and returns false when
that block is not in the error state. `api.retryFailedBlocks()` re-requests
every failed block and returns how many it requested. The error state clears
when the block is requested again, on `resetRemote()` and on disposal. In
cursor mode retrying restarts from the first block that is not loaded.

If the first window fails there are no rows to show, so render a full-grid
error overlay with a Retry action that calls `retryFailedBlocks()`.

Give the band `role="alert"` only when it first appears. Make the Retry button
a focusable button labelled with `retryLabel`, such as "Retry loading rows 201
to 300".
