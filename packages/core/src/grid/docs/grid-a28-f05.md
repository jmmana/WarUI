# Scroll frame-time profiler (GRID-A28-F05)

`createScrollProfiler({ driver, scrollPattern, speedRowsPerSecond, frameBudgetMs,
durationMs })` drives scrolling and records one duration per animation frame.
`scrollProfile(options)` runs it once.

**The scroll is scripted, not real input.** Position is a pure function of
elapsed time (`computeScrollPosition`), so runs are repeatable and no pointer or
wheel events are produced. Patterns: `vertical`, `horizontal`, `diagonal` and
`jump` (deterministic jumps every 250 ms). Speed is in rows per second (times
`rowHeight`). When the end of the content is reached before the duration elapses
the constant-speed patterns reverse.

The result has `frameSamples`, `p50`, `p95`, `percentOverBudget`, a
`histogram` (bins of half a budget, the last bin open-ended, counts sum to the
frame count), `longTaskSamples` (tasks of 50 ms or more, `null` and
`longTaskAvailable: false` when the browser has no `longtask` entries) and
`refreshRateHz`, taken from the median frame interval. `refreshMismatch` is true
when it differs clearly from the budget rate.

A run that sees a hidden tab is `valid: false` with `invalidReason:
'hidden-tab'`, since browsers throttle animation frames there. When
`prefersReducedMotion()` is true the run needs `confirmReducedMotion()` to
resolve true, otherwise the status is `cancelled`. `stop()` ends a run and keeps
the samples.

## Reading the histogram

Bins are multiples of half the budget. Most frames should sit in the first two
bins (up to one budget). A tail beyond three bins means visible hitches; compare
it with the long-task count to see whether main-thread work caused it.
