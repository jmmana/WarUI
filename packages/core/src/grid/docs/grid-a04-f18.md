# Automatic retry with exponential backoff (GRID-A04-F18)

Set `retry` on a remote grid to repeat failed window requests:

```ts
createGrid({
  rowModel: 'remote',
  remoteSource,
  retry: { maxAttempts: 3, baseDelayMs: 200, maxDelayMs: 5000, jitter: true },
  onRequestRetry: ({ attempt, delayMs }) =>
    log(`attempt ${attempt} in ${delayMs}ms`),
});
```

`maxAttempts` is the number of retries after the first try, so `0` (the
default) disables retry. The first try is attempt 1. The delay before attempt
`n` is `min(maxDelayMs, baseDelayMs * 2^(n-1))`. With `jitter` (default true)
the delay is a random value between half of it and all of it; `random` can
supply the random source for tests. An error with a finite non-negative
`retryAfterMs` uses that value instead.

`isRetryable(error)` decides which errors repeat. The default rejects
`AbortError` and an `error.status` from 400 to 499 except 408 and 429. Other
errors are retried. Non-retryable errors fail at once.

A retry keeps the request's slot, so it never adds to the in-flight count. A
cancelled request is never retried: cancelling (scrolling out of range,
`cancelPendingRequests`, `resetRemote`, a sort change, disposal) clears the
backoff timer. After the last attempt `remoteWindowFailed` fires once and the
block reports the `error` load state.

`onRequestRetry({ requestId, startIndex, endIndex, attempt, delayMs, error })`
runs before each wait. It is exposed as an option callback; a typed
`requestRetry` event is not part of this change. Retries are silent for
assistive technology: announce only the final failure.
