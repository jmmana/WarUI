# Scroll-aware request debouncing (GRID-A04-F15)

`createScrollFetchDebouncer(api, { scrollFetchDebounceMs, scrollVelocityThreshold,
blockSize, onFetchSkipped })` sits between a renderer and `api.requestWindow` of a
remote grid. The renderer calls `scrollTo(startIndex, endIndex, source)` instead of
`requestWindow`.

- `source: 'scroll'` (default) is debounced. Velocity is the change of `startIndex`
  per second between two calls. While it is above `scrollVelocityThreshold`
  (default 1000 rows/s) no request is issued. The last window is fetched
  `scrollFetchDebounceMs` (default 120) after the last fast call.
- When velocity falls below the threshold (slow scrolling or fading momentum) the
  window is fetched at once and any waiting window is dropped.
- `source: 'keyboard'` (arrows, Page Up/Down) and `'programmatic'` (scrollTo)
  always fetch immediately and discard a waiting window, so keyboard and screen
  reader users never wait.
- `scrollFetchDebounceMs: 0` turns debouncing off.
- `onFetchSkipped({ startIndex, endIndex, blockRanges, reason, velocity })` reports
  every skipped window. `blockRanges` lists the aligned blocks when `blockSize` is
  given.

`getPending()` reads the waiting window, `setDebounceMs` and `setVelocityThreshold`
change options at runtime and `dispose()` clears the timer.

## Tuning

Set the threshold near the speed of a normal reading scroll (rows per second at
your row height). Raise the debounce for expensive backends and keep it under
200 ms so the destination feels immediate. Pair it with `cancelOutOfRangeRequests`
so requests already in flight are aborted.
