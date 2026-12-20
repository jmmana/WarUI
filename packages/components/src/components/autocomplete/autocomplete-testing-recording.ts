import type { AutoCompleteRecordedCall } from './autocomplete-testing-extra.js';
import type { MockSourceContext } from './autocomplete-testing-sources.js';

/** Wraps a source so every call is recorded with its timing and status. */
export function createRecordedSource<
  S extends (ctx: MockSourceContext) => Promise<unknown>,
>(source: S, calls: AutoCompleteRecordedCall[], now: () => number): S {
  return (((ctx: MockSourceContext) => {
    const call: AutoCompleteRecordedCall = {
      query: ctx.query,
      startedAt: now(),
      settledAt: null,
      status: 'pending',
    };
    calls.push(call);
    return source(ctx).then(
      (v) => {
        call.settledAt = now();
        call.status = 'ok';
        return v;
      },
      (e: unknown) => {
        call.settledAt = now();
        call.status =
          e instanceof DOMException && e.name === 'AbortError'
            ? 'aborted'
            : 'error';
        throw e;
      },
    );  }) as S);
}

/** Checks recorded calls against a count or a list of queries or matchers. */
export function applyExpectRecordedCalls(
  calls: readonly AutoCompleteRecordedCall[],
  expected: number | readonly (string | RegExp)[],
): void {
      if (typeof expected === 'number') {
        if (calls.length !== expected)
          throw new Error(`expected ${expected} calls, got ${calls.length}`);
        return;
      }
      if (calls.length !== expected.length)
        throw new Error(
          `expected ${expected.length} calls, got ${calls.length}`,
        );
      expected.forEach((m, i) => {
        const q = calls[i]!.query;
        if (typeof m === 'string' ? m !== q : !m.test(q))
          throw new Error(`call ${i} was "${q}", expected ${String(m)}`);
      });
}
