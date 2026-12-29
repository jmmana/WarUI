/** `validate` and `validateAsync`: everything now, the server included. */
import {
  applyFlush,
  closeChecks,
  createFailure,
  handleTimeout,
} from './validation-async.js';
import {
  applyRun,
  computeAll,
  formatResult,
  getBlocking,
  type Engine,
} from './validation-engine.js';
import { createExternal } from './validation-external.js';
import { createContext, getObject, type Item } from './validation-answers.js';

/** Waits for the checks of properties that run. */
export async function handlePending(engine: Engine): Promise<void> {
  for (const path of engine.checks.jobs.keys()) applyFlush(engine.checks, path);
  await Promise.all([...engine.checks.jobs.values()].map((job) => job.done));
}

const handleWait = (time: number) =>
  new Promise((done) => setTimeout(done, time));

/** One object check with its timeout; a failure is tried again, slower. */
async function handleObjectCheck(
  engine: Engine,
  index: number,
): Promise<Item[]> {
  const { options, run } = engine;
  const validator = options.asyncObjectValidators![index]!;
  for (let attempt = 0; ; attempt++) {
    const controller = new AbortController();
    const context = {
      ...createContext(run, '', {}, 'object'),
      signal: controller.signal,
    };
    let kind: 'timeout' | 'asyncFailure';
    try {
      const work = validator(getObject(engine.core) as never, context);
      const answer = await handleTimeout(
        work,
        options.asyncTimeoutMs ?? 10_000,
        controller,
      );
      if (answer !== 'timeout' && answer !== 'aborted') {
        const list = answer
          ? typeof answer === 'string'
            ? [{ message: answer }]
            : [answer].flat()
          : [];
        return list.map((one) => ({
          ...createExternal(engine, one, 'async', false).item,
        }));
      }
      controller.abort();
      kind = 'timeout';
    } catch (error) {
      run.emitError('', error);
      kind = 'asyncFailure';
    }
    if (attempt >= (options.asyncRetry ?? 0))
      return [createFailure(engine.checks, '', kind, '')];
    await handleWait((options.asyncRetryDelayMs ?? 200) * 2 ** attempt);
  }
}

/** Asks the server again while the object changes under the answer. */
async function handleServer(engine: Engine): Promise<void> {
  const { options } = engine;
  engine.server = [];
  if (!options.asyncObjectValidators?.length) return;
  const isBroken = computeAll(engine).some((item) =>
    getBlocking(engine).includes(item.severity),
  );
  if (isBroken && !options.objectRulesAlways) return;
  for (let tries = 0; tries < 3; tries++) {
    const version = engine.version;
    const found = await Promise.all(
      options.asyncObjectValidators.map((_, index) =>
        handleObjectCheck(engine, index),
      ),
    );
    if (version !== engine.version) continue;
    engine.server = found.flat();
    return;
  }
}

/** A submit: shows everything and waits for every answer. */
export async function handleSubmit(engine: Engine) {
  if (!engine.core.grid.isConnected)
    throw new Error('war-property-grid: validate() on a destroyed grid.');
  engine.isSubmitted = true;
  engine.core.grid.ariaBusy = 'true';
  try {
    await engine.core.draw();
    closeChecks(engine.checks);
    applyRun(engine, 'all', 'submit');
    await handlePending(engine);
    await handleServer(engine);
  } finally {
    engine.core.grid.ariaBusy = null;
  }
  engine.redraw();
  const results = computeAll(engine);
  const valid = !results.some((item) =>
    getBlocking(engine).includes(item.severity),
  );
  const list = results.map(formatResult);
  return {
    valid,
    pending: false,
    results: list,
    errors: list
      .filter((one) => one.severity !== 'info')
      .map((one) => ({
        ...one,
        path: one.path ?? '',
        severity: one.severity as 'error' | 'warning',
      })),
  };
}
