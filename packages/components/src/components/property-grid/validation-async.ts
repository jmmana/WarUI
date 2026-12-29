/** Checks that take time: debounce, abort, timeout and failure (F18, F19). */
import {
  applyValidator,
  createContext,
  type Item,
  type Run,
} from './validation-answers.js';
import { getWords } from './validation-text.js';
import type * as Rule from './validation-rule-types.js';

export interface Check {
  readonly path: string;
  readonly value: unknown;
  readonly validators: readonly Rule.WarRuleAsyncValidator[];
  readonly descriptor: object;
  readonly debounce: number;
}

interface Job {
  readonly value: unknown;
  readonly controller: AbortController;
  /** Set when the answer is in. */
  items?: Item[];
  timer?: ReturnType<typeof setTimeout> | undefined;
  /** Starts now what waits for the debounce. */
  start?: (() => void) | undefined;
  /** `undefined` when a newer value took its place. */
  readonly done: Promise<Item[] | undefined>;
}

export interface Checks {
  readonly run: Run;
  readonly jobs: Map<string, Job>;
  readonly emit: (type: string, detail: Record<string, unknown>) => void;
  readonly changed: (path: string) => void;
}

/** True while a path waits for an answer. */
export const isPendingPath = (checks: Checks, path: string): boolean =>
  checks.jobs.has(path) && !checks.jobs.get(path)!.items;

/** True while any path waits. */
export const isAnyPending = (checks: Checks): boolean =>
  [...checks.jobs.keys()].some((path) => isPendingPath(checks, path));

/** Stops the check of a path and forgets its answer. */
export function closeCheck(checks: Checks, path: string): void {
  const job = checks.jobs.get(path);
  if (!job) return;
  checks.jobs.delete(path);
  clearTimeout(job.timer);
  if (job.items) return;
  job.controller.abort();
  // What still waited for its debounce was never sent.
  if (!job.start) checks.emit('asyncValidationAborted', { path });
}

/** A promise that gives up after the timeout of the grid. */
export async function handleTimeout<T>(
  work: PromiseLike<T>,
  time: number,
  controller: AbortController,
): Promise<T | 'timeout' | 'aborted'> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<'timeout' | 'aborted'>((done) => {
    timer = setTimeout(() => done('timeout'), time);
    controller.signal.addEventListener('abort', () => done('aborted'));
  });
  try {
    return await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
}

/** The result for a check that could not answer. */
export function createFailure(
  checks: Pick<Checks, 'run'>,
  path: string,
  kind: 'timeout' | 'asyncFailure',
  label: string,
): Item {
  const { options, source } = checks.run;
  const isLate = kind === 'timeout';
  const severity = isLate
    ? (options.timeoutSeverity ?? 'error')
    : (options.asyncFailure?.severity ?? 'warning');
  const own = isLate ? undefined : options.asyncFailure?.message;
  const text = () =>
    own ?? getWords(source, isLate ? 'Timeout' : 'AsyncFailed', { label });
  return { ruleId: kind, severity, path, source: 'async', gate: [path], text };
}

async function handleValidator(
  checks: Checks,
  { path, value, descriptor }: Check,
  validator: Rule.WarRuleAsyncValidator,
  controller: AbortController,
): Promise<Item[]> {
  const context = {
    ...createContext(checks.run, path, descriptor, 'async'),
    signal: controller.signal,
  };
  const time = checks.run.options.asyncTimeoutMs ?? 10_000;
  try {
    const answer = await handleTimeout(
      validator(value as never, context, controller.signal),
      time,
      controller,
    );
    if (answer === 'aborted') return [];
    if (answer === 'timeout')
      return [createFailure(checks, path, 'timeout', path)];
    return applyValidator(checks.run, path, undefined, () => answer).map(
      (one) => ({ ...one, source: 'async' }),
    );
  } catch (error) {
    checks.run.emitError(path, error);
    return [createFailure(checks, path, 'asyncFailure', path)];
  }
}

async function handleJob(
  checks: Checks,
  check: Check,
  job: Job,
): Promise<Item[] | undefined> {
  const { path } = check;
  const started = Date.now();
  checks.emit('asyncValidationStart', { path, value: check.value });
  const found = await Promise.all(
    check.validators.map((validator) =>
      handleValidator(checks, check, validator, job.controller),
    ),
  );
  if (job.controller.signal.aborted || checks.jobs.get(path) !== job)
    return undefined;
  job.items = found.flat();
  checks.emit('asyncValidationEnd', {
    path,
    value: check.value,
    durationMs: Date.now() - started,
  });
  checks.changed(path);
  return job.items;
}

/** Checks a value once: the same value asks nothing again. */
export function applyCheck(
  checks: Checks,
  check: Check,
): Promise<Item[] | undefined> {
  const before = checks.jobs.get(check.path);
  if (before && Object.is(before.value, check.value)) return before.done;
  closeCheck(checks, check.path);
  const controller = new AbortController();
  let finish: (items: Item[] | undefined) => void;
  const done = new Promise<Item[] | undefined>((resolve) => (finish = resolve));
  const job: Job = { value: check.value, controller, done };
  controller.signal.addEventListener('abort', () => finish(undefined));
  job.start = () => {
    clearTimeout(job.timer);
    job.start = undefined;
    void handleJob(checks, check, job).then(finish);
  };
  checks.jobs.set(check.path, job);
  if (check.debounce > 0) job.timer = setTimeout(job.start, check.debounce);
  else job.start();
  checks.changed(check.path);
  return done;
}

/** Leaving the editor does not wait for the debounce. */
export const applyFlush = (checks: Checks, path: string): void =>
  checks.jobs.get(path)?.start?.();

/** Stops every check. */
export function closeChecks(checks: Checks): void {
  for (const path of [...checks.jobs.keys()]) closeCheck(checks, path);
}
