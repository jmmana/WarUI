/** What a handler is given, and how long it may take. */
import { createFormCopy } from './form-data.js';
import type { FormController } from './form-controller.js';
import type { WarFormSubmitContext, WarFormValues } from './form-types.js';

/** A handler that did not answer within `submitTimeout`. */
export class SubmitTimeoutError extends Error {
  override readonly name = 'SubmitTimeoutError';
}

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as { then?: unknown } | undefined)?.then === 'function';

type Stepped = WarFormValues | void;

/**
 * The values after `transformValues` and then each step of `transformPipeline`,
 * from a copy; a step that returns nothing changes nothing. A promise only when
 * a step is one, so a send without them stays immediate.
 */
export function getTransformed(
  { host }: FormController,
  values: WarFormValues,
  context: WarFormSubmitContext,
): WarFormValues | Promise<WarFormValues> {
  const first = host.transformValues;
  const steps = [...(first ? [first] : []), ...(host.transformPipeline ?? [])];
  if (!steps.length) return values;
  let out: WarFormValues | Promise<WarFormValues> = createFormCopy(values);
  for (const step of steps) {
    const apply = (input: WarFormValues) => {
      const next = step(input, context);
      return next instanceof Promise
        ? next.then((value: Stepped) => value ?? input)
        : (next ?? input);
    };
    out = out instanceof Promise ? out.then(apply) : apply(out);
  }
  return out;
}

/** The answer of a handler, or `SubmitTimeoutError` when it takes too long. */
export function getTimed(
  answer: unknown,
  ms: number | undefined,
  abort: AbortController,
): unknown {
  if (!ms || !(ms > 0) || !isThenable(answer)) return answer;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const error = new SubmitTimeoutError(`No answer after ${ms} ms.`);
      // First the failure: a handler that obeys the signal answers after it.
      reject(error);
      abort.abort(error);
    }, ms);
    const stop = () => clearTimeout(timer);
    abort.signal.addEventListener('abort', stop, { once: true });
    void Promise.resolve(answer).then(resolve, reject).then(stop, stop);
  });
}
