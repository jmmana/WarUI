# Memory footprint and leak check (GRID-A28-F06)

`runMemoryCheck({ mount, operate, leakCycles })` mounts a grid, works on it and
destroys it repeatedly, after one unrecorded warm-up cycle. It returns the
`baseline`, `afterMount`, `afterOperations` and `afterTeardown` readings,
`retainedDeltaBytes` and `leftoverNodes`.

Each reading names its source: `precise`
(`measureUserAgentSpecificMemory`, cross-origin isolated pages), `approximate`
(`performance.memory`) or `unavailable`. Without a memory API `leaking` is
`undefined`. Otherwise a line is fitted to the readings after each teardown
(`linearTrend`); `leaking` is true when the slope is above `leakBytesPerCycle`
(100 KiB) and r² is at least 0.8. Garbage collection cannot be forced from a
page, so treat approximate numbers as a signal to profile, not as proof.
`leftoverNodes` compares element counts of the whole document, so run the check
while nothing else changes the page.
