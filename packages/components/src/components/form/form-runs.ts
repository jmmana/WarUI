/** The checks in flight: a newer one takes its paths away from the older ones. */
import type { RunCause } from './form-rule-run.js';

export interface Run {
  abort: AbortController;
  /** The paths this run still answers for; undefined means the whole form. */
  paths: Set<string> | undefined;
  cause?: RunCause;
  isAsyncOnly?: boolean;
  skipAsync?: boolean;
}

/** Starts a run, dropping from older ones the paths it checks. */
export function createRun(
  runs: Set<Run>,
  paths: ReadonlySet<string> | undefined,
): Run {
  for (const run of runs) {
    if (paths === undefined) run.paths = new Set();
    else for (const path of paths) run.paths?.delete(path);
    if (run.paths?.size !== 0) continue;
    run.abort.abort();
    runs.delete(run);
  }
  const run = {
    abort: new AbortController(),
    paths: paths && new Set(paths),
  };
  runs.add(run);
  return run;
}
