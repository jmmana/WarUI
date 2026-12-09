import { GridConfigError, createGrid } from './create-grid.js';
import { VERSION } from '../version.js';
import {
  collectEnvironment,
  type EnvironmentInfo,
  type EnvironmentOverrides,
} from './environment.js';

/** Lifecycle of a benchmark run. */
export type BenchRunnerState =
  'idle' | 'warming' | 'running' | 'aborted' | 'complete' | 'error';

export interface BenchScenarioContext {
  /** Aborted when the run is aborted. */
  readonly signal: AbortSignal;
  /** Zero-based iteration index, or -1 for a warm-up iteration. */
  readonly iteration: number;
}

export interface BenchMounted {
  /** Fully tears down everything the scenario created. */
  destroy(): void;
}

export interface BenchScenario {
  readonly id: string;
  readonly label: string;
  /** Operation measured, for example 'initial render'. */
  readonly operation: string;
  readonly rows: number;
  readonly columns: number;
  /** Mounts the grid into a fresh container. The runner measures this call up to the first committed paint. */
  mount(
    container: HTMLElement,
    context: BenchScenarioContext,
  ): BenchMounted | void;
}

export interface BenchScenarioRegistry {
  register(scenario: BenchScenario): void;
  unregister(id: string): boolean;
  get(id: string): BenchScenario | undefined;
  list(): readonly BenchScenario[];
}

export interface BenchIterationResult {
  /** Zero-based index. */
  readonly index: number;
  /** Milliseconds from the mount call to the first committed paint. */
  readonly durationMs: number;
  readonly status: 'ok' | 'error';
  readonly error?: string;
  /** True when the tab was hidden before or after the iteration. */
  readonly tabHidden: boolean;
}

export interface BenchSummary {
  readonly count: number;
  readonly minMs: number;
  readonly maxMs: number;
  readonly meanMs: number;
  readonly medianMs: number;
}

export interface BenchRunResult {
  readonly scenarioId: string;
  readonly status: 'complete' | 'incomplete' | 'error';
  readonly requested: number;
  readonly iterations: readonly BenchIterationResult[];
  /** Present only for complete runs. Incomplete runs are excluded from statistics. */
  readonly summary?: BenchSummary;
  readonly error?: string;
  /** Environment captured when the run started. */
  readonly environment: EnvironmentInfo;
}

export interface BenchRunOptions {
  /** Number of measured iterations. Defaults to the runner option, then 10. */
  readonly iterations?: number;
}

export interface BenchRunnerOptions {
  readonly registry?: BenchScenarioRegistry;
  readonly iterations?: number;
  /** Unrecorded iterations before measuring. Defaults to 0. */
  readonly warmup?: number;
  /** Parent of the default containers. Defaults to document.body. */
  readonly host?: HTMLElement;
  readonly createContainer?: () => HTMLElement;
  readonly removeContainer?: (container: HTMLElement) => void;
  readonly now?: () => number;
  /** Resolves after the next committed paint. Defaults to requestAnimationFrame plus a task. */
  readonly nextPaint?: () => Promise<void>;
  readonly isHidden?: () => boolean;
  /** Resolves when the tab is visible again. */
  readonly waitVisible?: () => Promise<void>;
  readonly onStateChange?: (state: BenchRunnerState) => void;
  readonly onIterationComplete?: (result: BenchIterationResult) => void;
  readonly onRunComplete?: (result: BenchRunResult) => void;
  readonly onRunError?: (error: unknown) => void;
  /** User-entered environment values stamped on each run. */
  readonly environmentOverrides?: EnvironmentOverrides;
}

export interface BenchRunner {
  /** Version of the WarGrid package the runner measures. */
  readonly version: string;
  getState(): BenchRunnerState;
  getResults(): readonly BenchIterationResult[];
  run(scenarioId: string, options?: BenchRunOptions): Promise<BenchRunResult>;
  /** Stops after the current iteration and marks the run incomplete. */
  abort(): void;
  /** Replaces the environment overrides. Applies to subsequent runs only. */
  setEnvironmentOverrides(overrides: EnvironmentOverrides): void;
}

export function createScenarioRegistry(): BenchScenarioRegistry {
  const map = new Map<string, BenchScenario>();
  return {
    register(scenario) {
      if (!scenario?.id || typeof scenario.mount !== 'function')
        throw new GridConfigError(
          'scenario',
          'expected an id and a mount function',
        );
      if (map.has(scenario.id))
        throw new GridConfigError(
          'scenario.id',
          `duplicate scenario "${scenario.id}"`,
        );
      map.set(scenario.id, scenario);
    },
    unregister: (id) => map.delete(id),
    get: (id) => map.get(id),
    list: () => [...map.values()],
  };
}

type BenchRow = Record<string, number>;

export const standardScenarioId = 'standard-10k-x-20';

const standardScenario: BenchScenario = {
  id: standardScenarioId,
  label: 'Standard 10K x 20',
  operation: 'initial render',
  rows: 10_000,
  columns: 20,
  mount(container) {
    const rows: BenchRow[] = Array.from({ length: 10_000 }, (_, r) => {
      const row: BenchRow = { id: r };
      for (let c = 0; c < 20; c++) row[`c${c}`] = r * (c + 1);
      return row;
    });
    const columns = Array.from({ length: 20 }, (_, c) => ({
      id: `c${c}`,
      header: `Column ${c + 1}`,
      field: `c${c}`,
    }));
    const grid = createGrid<BenchRow>({
      rows,
      columns,
      getRowId: (row) => row.id as number,
      batching: 'sync',
      development: false,
    });
    const doc = container.ownerDocument;
    const root = doc.createElement('div');
    root.setAttribute('role', 'grid');
    root.setAttribute('aria-label', 'Benchmark grid');
    root.setAttribute('aria-rowcount', String(rows.length + 1));
    root.setAttribute('aria-colcount', '20');
    const fragment = doc.createDocumentFragment();
    const head = doc.createElement('div');
    head.setAttribute('role', 'row');
    for (const column of columns) {
      const cell = doc.createElement('span');
      cell.setAttribute('role', 'columnheader');
      cell.textContent = column.header;
      head.append(cell);
    }
    fragment.append(head);
    for (const row of grid.getVisibleRows()) {
      const line = doc.createElement('div');
      line.setAttribute('role', 'row');
      for (const column of columns) {
        const cell = doc.createElement('span');
        cell.setAttribute('role', 'gridcell');
        cell.textContent = String(grid.getCellValue(row, column.id));
        line.append(cell);
      }
      fragment.append(line);
    }
    root.append(fragment);
    container.append(root);
    return {
      destroy() {
        grid.dispose();
        root.remove();
      },
    };
  },
};

/** Scenarios available to the lab. Contains the Standard scenario. */
export const scenarioRegistry: BenchScenarioRegistry = createScenarioRegistry();
scenarioRegistry.register(standardScenario);

/** Summary statistics over successful iterations. */
export function summarizeBench(
  results: readonly BenchIterationResult[],
): BenchSummary | undefined {
  const times = results
    .filter((r) => r.status === 'ok')
    .map((r) => r.durationMs)
    .sort((a, b) => a - b);
  if (!times.length) return undefined;
  const mid = Math.floor(times.length / 2);
  const median =
    times.length % 2
      ? (times[mid] as number)
      : ((times[mid - 1] as number) + (times[mid] as number)) / 2;
  return {
    count: times.length,
    minMs: times[0] as number,
    maxMs: times[times.length - 1] as number,
    meanMs: times.reduce((a, b) => a + b, 0) / times.length,
    medianMs: median,
  };
}

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const defaultNextPaint = () =>
  new Promise<void>((resolve) => {
    const done = () => void setTimeout(resolve, 0);
    if (typeof requestAnimationFrame === 'function')
      requestAnimationFrame(done);
    else setTimeout(resolve, 0);
  });

const defaultIsHidden = () =>
  typeof document !== 'undefined' && document.visibilityState === 'hidden';

const defaultWaitVisible = () =>
  new Promise<void>((resolve) => {
    if (typeof document === 'undefined' || !defaultIsHidden()) {
      resolve();
      return;
    }
    const listener = () => {
      if (document.visibilityState !== 'hidden') {
        document.removeEventListener('visibilitychange', listener);
        resolve();
      }
    };
    document.addEventListener('visibilitychange', listener);
  });

const message = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

/** Runs one benchmark scenario at a time, mounting a fresh grid per iteration. */
export function createBenchRunner(
  options: BenchRunnerOptions = {},
): BenchRunner {
  const registry = options.registry ?? scenarioRegistry;
  const now = options.now ?? (() => performance.now());
  const nextPaint = options.nextPaint ?? defaultNextPaint;
  const isHidden = options.isHidden ?? defaultIsHidden;
  const waitVisible = options.waitVisible ?? defaultWaitVisible;
  const createContainer =
    options.createContainer ??
    (() => {
      const el = document.createElement('div');
      el.style.cssText =
        'position:fixed;left:-10000px;top:0;width:800px;height:400px;overflow:auto';
      (options.host ?? document.body).append(el);
      return el;
    });
  const removeContainer = options.removeContainer ?? ((el) => el.remove());
  let state: BenchRunnerState = 'idle';
  let results: BenchIterationResult[] = [];
  let controller: AbortController | undefined;
  let aborted = false;
  let overrides: EnvironmentOverrides = { ...options.environmentOverrides };

  const setState = (next: BenchRunnerState) => {
    state = next;
    safe(() => options.onStateChange?.(next));
  };
  const safe = (fn: () => void) => {
    try {
      fn();
    } catch (error) {
      console.error(error);
    }
  };

  async function once(
    scenario: BenchScenario,
    index: number,
    hiddenBefore: boolean,
    signal: AbortSignal,
  ): Promise<BenchIterationResult> {
    const container = createContainer();
    let handle: BenchMounted | void = undefined;
    let failure: unknown;
    const start = now();
    try {
      handle = scenario.mount(container, { signal, iteration: index });
      await nextPaint();
    } catch (error) {
      failure = error;
    }
    const durationMs = now() - start;
    try {
      handle?.destroy();
    } catch (error) {
      failure ??= error;
    }
    try {
      removeContainer(container);
    } catch (error) {
      failure ??= error;
    }
    await tick();
    const tabHidden = hiddenBefore || isHidden();
    return {
      index,
      durationMs,
      status: failure === undefined ? 'ok' : 'error',
      ...(failure !== undefined && { error: message(failure) }),
      tabHidden,
    };
  }

  return {
    version: VERSION,
    getState: () => state,
    getResults: () => results,
    setEnvironmentOverrides(next) {
      overrides = { ...next };
    },
    abort() {
      if (state !== 'running' && state !== 'warming') return;
      aborted = true;
      controller?.abort();
    },
    async run(scenarioId, runOptions = {}) {
      if (state === 'running' || state === 'warming')
        throw new GridConfigError('run', 'a run is already in progress');
      const scenario = registry.get(scenarioId);
      if (!scenario)
        throw new GridConfigError(
          'scenarioId',
          `unknown scenario "${scenarioId}"`,
        );
      const requested = runOptions.iterations ?? options.iterations ?? 10;
      if (!Number.isSafeInteger(requested) || requested < 1)
        throw new GridConfigError('iterations', 'expected a positive integer');
      const warmup = options.warmup ?? 0;
      if (!Number.isSafeInteger(warmup) || warmup < 0)
        throw new GridConfigError('warmup', 'expected a non-negative integer');
      const environment = collectEnvironment({ overrides });
      aborted = false;
      controller = new AbortController();
      const signal = controller.signal;
      results = [];
      setState(warmup > 0 ? 'warming' : 'running');
      try {
        for (let w = 0; w < warmup && !aborted; w++) {
          const hidden = isHidden();
          if (hidden) await waitVisible();
          await once(scenario, -1, hidden, signal);
        }
        if (warmup > 0 && !aborted) setState('running');
        for (let i = 0; i < requested && !aborted; i++) {
          const hidden = isHidden();
          if (hidden) await waitVisible();
          const result = await once(scenario, i, hidden, signal);
          results.push(result);
          safe(() => options.onIterationComplete?.(result));
        }
      } catch (error) {
        setState('error');
        safe(() => options.onRunError?.(error));
        return {
          scenarioId,
          status: 'error',
          requested,
          iterations: [...results],
          error: message(error),
          environment,
        };
      }
      const iterations = [...results];
      let result: BenchRunResult;
      if (aborted) {
        setState('aborted');
        result = {
          scenarioId,
          status: 'incomplete',
          requested,
          iterations,
          environment,
        };
      } else {
        setState('complete');
        const summary = summarizeBench(iterations);
        result = {
          scenarioId,
          status: 'complete',
          requested,
          iterations,
          environment,
          ...(summary && { summary }),
        };
      }
      safe(() => options.onRunComplete?.(result));
      return result;
    },
  };
}
