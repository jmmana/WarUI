## Prefetch and overscan blocks (GRID-A04-F06)

Set `prefetchBlocks` (with `blockSize`) on a remote grid to fetch blocks ahead
of the viewport. Every request now carries `priority`: `'visible'` for blocks in
view and `'prefetch'` for blocks fetched ahead. `prefetchBlocks` defaults to 0,
which issues no prefetch requests.

Scheduling rules:

- Prefetch is queued after each `requestWindow` and starts only when no visible
  request is in flight, so visible requests always go first. A new
  `requestWindow` replaces the queue.
- With `prefetchDirectionAware` (default true) the next `prefetchBlocks` blocks
  follow the scroll direction: below when the window start moves down, above
  when it moves up. Without it prefetch always goes downward.
- A block in view is never prefetched. Prefetch never reaches blocks at or past a
  known exact `totalCount`, and stops once the end of data is known
  (short block or `isLastBlock`). It waits until the pagination mode is known
  and is skipped in cursor mode.
- Prefetched blocks are ordinary cached blocks and count toward
  `maxCachedBlocks`. The depth is capped at `maxCachedBlocks`, and blocks in
  view are protected, so prefetch cannot evict them.
- In-flight prefetch requests are not aborted when the viewport moves away.
  Model changes, `resetRemote()` and refreshes still cancel them.

`onPrefetchIssued({ requestId, startIndex, endIndex, blockIndex, direction })`
is called for every prefetch request. Failed prefetches are reported through
`remoteWindowFailed` and are not retried automatically. Prefetch has no UI of its
own: it reduces loading announcements for keyboard users paging through data.
