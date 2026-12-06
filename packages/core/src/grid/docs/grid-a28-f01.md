# Benchmark lab runner shell (GRID-A28-F01)

`createBenchRunner(options)` runs one benchmark scenario at a time and reports
raw timings as they arrive. The same runner is used on the docs site, locally
and in CI.

```ts
import { createBenchRunner } from '@warlockcode/warui-core';

const runner = createBenchRunner({
  onIterationComplete: (row) => console.log(row.index, row.durationMs),
});
const result = await runner.run('standard-10k-x-20', { iterations: 10 });
```

## Lifecycle

`getState()` returns `idle`, `warming` (only with `warmup` above 0), `running`,
`aborted`, `complete` or `error`. `error` means the run itself failed, for
example the container could not be created. A grid that throws while mounting
is only an iteration error: the row has `status: 'error'` and the run
continues.

## Isolation contract

Every iteration creates a fresh container, mounts the grid into it, waits for
the first committed paint, then calls the scenario's `destroy`, removes the
container and yields one task so the browser can collect garbage. Nothing
survives between iterations. The runner makes no network request.

## First committed paint

Time is measured from the `scenario.mount` call until `nextPaint()` resolves.
The default waits for `requestAnimationFrame` plus one task. Pass `nextPaint`
to use another marker. Setup before the call and teardown after it are not
counted.

## Abort and statistics

`abort()` stops after the current iteration. The result has status
`incomplete`, the rows collected so far, and no `summary`. A complete run has a
`summary` (count, min, max, mean, median) over successful iterations.

## Hidden tabs

If the tab is hidden before an iteration, the runner waits until it is visible
again. An iteration that started hidden, or ended hidden, has `tabHidden: true`.

## Scenarios

`scenarioRegistry` holds the built-in `standard-10k-x-20` scenario (10,000 rows,
20 columns, operation `initial render`). `createScenarioRegistry()` makes a
separate registry for custom scenarios. `version` on the runner is the WarGrid
package version that is measured.

## Page layout

The live example shows a status bar, a toolbar with the iteration count (5 to
50), Run and Abort, a results grid with one row per iteration, a polite status
line (updated at most once per second while running), a summary and an optional
raw log. Configuration controls are disabled while a run is active.
