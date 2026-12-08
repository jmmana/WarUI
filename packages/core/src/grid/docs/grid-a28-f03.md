# Percentile statistics and warm-up control (GRID-A28-F03)

`summarize(samples, { percentileMethod, lowConfidenceBelow })` returns a
`SampleSummary`: `count`, `errorCount`, `warmupExcluded`, `min`, `max`, `mean`,
`stdDev` (sample, n - 1), `p50`, `p95`, `method` and `p95LowConfidence`.
Samples are numbers (milliseconds) or records `{ durationMs, status, warmup }`.
Warm-up and error samples never contribute.

`collectSamples(op, { warmupIterations (0-20), measuredIterations })` runs the
operation and flags the first iterations as warm-up. Recomputing with another
`percentileMethod` only calls `summarize` again; nothing is re-measured.

## Percentile methods

For sorted samples `x` of size `n`:

- `nearest-rank`: `x[ceil(p/100 * n)]` (1-based). For `[15,20,35,40,50]`, p50 is 35 and p95 is 50.
- `linear`: position `(p/100) * (n - 1)`, interpolating between neighbours. The same vector gives p50 35 and p95 48.

p95 is flagged low confidence when fewer than 20 samples were measured.

## Why p50 and p95

The mean hides outliers. The median shows the typical run and p95 the tail that
users notice. Show the sample count next to each, and spell out units
(milliseconds) for screen readers.
