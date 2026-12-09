# Noise detection and significance testing (GRID-A28-F16)

`noiseReport(durations)` gives the median, the coefficient of variation
(`noisy` above 0.10) and a percentile bootstrap interval of the median (2000
resamples, fixed seed). `significanceTest(baseline, candidate)` adds a
two-sided Mann-Whitney U test (normal approximation with tie and continuity
corrections). The verdict is `slower` or `faster` only when both sides have five
samples or more, the intervals do not overlap and `pValue` is below
`1 - confidenceLevel`; otherwise it is `inconclusive`.
