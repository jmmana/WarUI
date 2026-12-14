import { describe, expect, it } from 'vitest';
import { createAsyncFormulaCell } from './formula-async-functions.js';

describe('async formula cell', () => {
  it('shows pending then the result', async () => {
    const states: string[] = [];
    const c = createAsyncFormulaCell((i) => Promise.resolve(i + '!'), {
      onState: (s) => states.push(s),
    });
    await c.setInput('a');
    expect(c.state).toEqual({ value: 'a!', state: 'ready' });
    expect(states).toEqual(['pending', 'ready']);
  });
  it('ignores late results of superseded requests', async () => {
    const resolvers: ((v: string) => void)[] = [];
    const sigs: { aborted: boolean }[] = [];
    const c = createAsyncFormulaCell((_i, s) => {
      sigs.push(s);
      return new Promise<string>((r) => resolvers.push(r));
    });
    const p1 = c.setInput('one');
    const p2 = c.setInput('two');
    expect(sigs[0]?.aborted).toBe(true);
    resolvers[1]?.('second');
    resolvers[0]?.('first');
    await Promise.all([p1, p2]);
    expect(c.state.value).toBe('second');
  });
  it('maps errors and timeouts', async () => {
    const e = createAsyncFormulaCell(() => Promise.reject(new Error('x')), {
      errorValue: '#ERR',
    });
    await e.setInput('a');
    expect(e.state).toEqual({ value: '#ERR', state: 'error' });
    const t = createAsyncFormulaCell(() => new Promise(() => undefined), {
      timeoutMs: 5,
    });
    await t.setInput('a');
    expect(t.state.state).toBe('error');
  });
});
