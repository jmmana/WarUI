/**
 * Runs the async validators of a field: one run at a time, the newer one
 * replacing the older, with a time limit and, when asked, a cache.
 */
import { getValueIdentity } from './form-identity.js';
import { GROUP, getGroupAsyncValidators } from './form-field-groups.js';
import { getActiveValidators } from './form-conditions.js';
import { FormAsyncCache } from './form-async-cache.js';
import type {
  WarFormAsyncOptions,
  WarFormAsyncValidator,
} from './form-async-types.js';
import { renderPending } from './form-async-view.js';
import type { FormController } from './form-controller.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import type { WarFormValidatorContext } from './form-types.js';

/** What a run ended with; `reason` when it could not answer. */
export interface AsyncOutcome {
  answers: unknown[];
  reason?: 'asyncTimeout' | 'asyncFailed';
}

interface Job {
  id: number;
  key: string | undefined;
  abort: AbortController;
  outcome: Promise<AsyncOutcome | undefined>;
}

const CANCELLED = new Error('cancelled');
const LATE = new Error('late');

/** The answer of one call; rejects when it is cancelled or takes too long. */
function getAnswer(
  run: () => unknown,
  signal: AbortSignal,
  limit: number | undefined,
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    // Over before it began: the validator is not asked.
    if (signal.aborted) return void reject(signal.reason as Error);
    const timer = limit ? setTimeout(() => reject(LATE), limit) : undefined;
    const stop = () => reject(signal.reason === LATE ? LATE : CANCELLED);
    signal.addEventListener('abort', stop, { once: true });
    void new Promise((settle) => settle(run()))
      .then(resolve, reject)
      .finally(() => clearTimeout(timer));
  });
}

/** True when an answer says nothing is wrong. */
const isFine = (answer: unknown): boolean =>
  !answer || (Array.isArray(answer) && !answer.length);

export class FormAsync {
  readonly #jobs = new Map<string, Job>();
  readonly #ids = new Map<string, number>();
  readonly cache = new FormAsyncCache();
  /** Paths whose last run failed or ran late: `retry` asks them alone. */
  readonly failed = new Set<string>();

  constructor(readonly form: FormController) {}

  get size(): number {
    return this.#jobs.size;
  }

  isPending(path: string): boolean {
    return this.#jobs.has(path);
  }

  /** The number of the newest run of a field; 0 before the first. */
  getRunId(path: string): number {
    return this.#ids.get(path) ?? 0;
  }

  /** The async validators of a path: those of the form, then of the field. */
  getValidators(path: string): readonly WarFormAsyncValidator[] {
    if (path.startsWith(GROUP)) return getGroupAsyncValidators(this.form, path);
    const { host, values } = this.form;
    if (!path) return host.formAsyncValidators ?? [];
    return getActiveValidators(this.form, path, [
      ...[host.asyncValidators?.[path] ?? []].flat(),
      ...(values.getRule(path)?.asyncValidators ?? []),
    ]);
  }

  /** Every path that has one by name. */
  getPaths(): string[] {
    const { host } = this.form;
    return Object.keys({
      ...Object.fromEntries(
        Object.keys(host.groups ?? {}).map((name) => [GROUP + name, 0]),
      ),
      ...host.asyncValidators,
      ...host.fields,
      ...host.registered,
      // A field of a row is named by its list, as `guests[].email`.
      ...Object.fromEntries(this.form.groups.map((group) => [group.path, 0])),
      // The whole form is the empty path.
      '': 0,
    }).filter(
      (path) => !path.includes('[]') && this.getValidators(path).length,
    );
  }

  getSettings(path: string): WarFormAsyncOptions {
    const { host, values } = this.form;
    const own = values.getRule(path);
    return {
      asyncTimeoutMs: own?.asyncTimeoutMs ?? host.asyncTimeoutMs,
      onAsyncFailure: own?.onAsyncFailure ?? host.onAsyncFailure,
      asyncWhen: own?.asyncWhen ?? host.asyncWhen,
      // A group reads several values: one value is no key for its answer.
      asyncCache:
        !path || path.startsWith(GROUP)
          ? false
          : (own?.asyncCache ?? host.asyncCache),
    };
  }

  /** Undefined when the value cannot be told: nothing is shared or kept. */
  #getKey(path: string, value: unknown): string | undefined {
    const cache = this.getSettings(path).asyncCache;
    try {
      return (cache && cache.key?.(value)) || getValueIdentity(value);
    } catch {
      return undefined;
    }
  }

  /** What a path holds; all the values for the form. */
  read(values: unknown, path: string): unknown {
    return path ? getFormPathValue(values, path) : values;
  }

  /** True when what a path holds is still what was asked about. */
  isCurrent(path: string, value: unknown): boolean {
    const now = this.read(this.form.values.current, path);
    const key = this.#getKey(path, now);
    return key !== undefined && key === this.#getKey(path, value);
  }

  /**
   * Asks the validators about a value; the same value shares the run already on
   * its way. Undefined when the run was cancelled or replaced.
   */
  run(
    path: string,
    value: unknown,
    createContext: (signal: AbortSignal) => WarFormValidatorContext,
    isLast: (answer: unknown) => boolean,
  ): Promise<AsyncOutcome | undefined> {
    const key = this.#getKey(path, value);
    const running = this.#jobs.get(path);
    if (key !== undefined && running?.key === key) return running.outcome;
    // Quiet: emptying the pending text here would have it read again.
    this.cancel([path], true);
    const id = this.getRunId(path) + 1;
    this.#ids.set(path, id);
    const abort = new AbortController();
    if (this.isLate) abort.abort(LATE);
    const job = { id, key, abort } as Job;
    this.#jobs.set(path, job);
    this.failed.delete(path);
    this.form.emit('form-async-validation-start', { path, runId: id });
    this.#update();
    job.outcome = this.#computeOutcome(path, value, job, createContext, isLast);
    return job.outcome;
  }

  async #computeOutcome(
    path: string,
    value: unknown,
    job: Job,
    createContext: (signal: AbortSignal) => WarFormValidatorContext,
    isLast: (answer: unknown) => boolean,
  ): Promise<AsyncOutcome | undefined> {
    const { asyncCache: cache, asyncTimeoutMs } = this.getSettings(path);
    const { signal } = job.abort;
    const outcome: AsyncOutcome = { answers: [] };
    try {
      for (const [at, validate] of this.getValidators(path).entries()) {
        const kept = cache ? this.cache.get(path, at, job.key, cache) : null;
        let answer = kept?.answer;
        if (kept)
          this.form.emit('form-async-cache-hit', { path, key: job.key });
        else {
          answer = await getAnswer(
            () => validate(value, createContext(signal), signal),
            signal,
            asyncTimeoutMs,
          );
          if (cache) this.cache.set(path, at, job.key, answer, cache);
        }
        outcome.answers.push(answer);
        if (isLast(answer)) break;
      }
    } catch (error) {
      if (signal.aborted && signal.reason !== LATE) return undefined;
      outcome.reason = error === LATE ? 'asyncTimeout' : 'asyncFailed';
      // A late check is told to stop; its listeners read the same signal.
      job.abort.abort();
      this.failed.add(path);
      this.form.emit('form-async-validation-failed', {
        path,
        runId: job.id,
        reason: outcome.reason,
        ...(error !== LATE && { error }),
      });
    }
    if (this.#jobs.get(path) !== job) return undefined;
    this.#jobs.delete(path);
    const { reason, answers } = outcome;
    const result = reason ?? answers.find((answer) => !isFine(answer)) ?? null;
    const detail = { path, runId: job.id, result };
    this.form.emit('form-async-validation-end', detail);
    this.#update();
    return outcome;
  }

  /** True from the submit's time limit until that submit is answered. */
  isLate = false;

  /** Ends every run on its way, and any begun after, as one that ran late. */
  expire(): void {
    this.isLate = true;
    for (const job of this.#jobs.values()) job.abort.abort(LATE);
  }

  /** Stops what is on its way for these paths, or for all. */
  cancel(paths?: Iterable<string>, isQuiet = false): void {
    let isChanged = false;
    for (const name of paths ?? [...this.#jobs.keys()]) {
      const path = parseCanonicalPath(name) ?? name;
      const job = this.#jobs.get(path);
      if (!job) continue;
      isChanged = true;
      this.#jobs.delete(path);
      job.abort.abort();
      this.form.emit('form-async-validation-cancelled', {
        path,
        runId: job.id,
      });
    }
    if (isChanged && !isQuiet) this.#update();
  }

  #update(): void {
    renderPending(
      this.form,
      new Set(this.#jobs.keys()),
      this.form.host.pendingMessage ?? this.form.text('formChecking'),
    );
    this.form.syncState();
  }
}
