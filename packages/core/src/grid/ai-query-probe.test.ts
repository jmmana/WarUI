import { describe, expect, it } from 'vitest';
import { probeAiQuery } from './ai-query-probe.js';

describe('probeAiQuery', () => {
  it('retries with the previous error', async () => {
    const seen: (string | undefined)[] = [];
    const r = await probeAiQuery(
      (e) => {
        seen.push(e);
        return Promise.resolve(e ? 'select 1' : 'selec 1');
      },
      (sql) =>
        sql === 'select 1'
          ? Promise.resolve()
          : Promise.reject(new Error('syntax')),
    );
    expect(r).toEqual({ ok: true, sql: 'select 1', attempts: 2 });
    expect(seen).toEqual([undefined, 'syntax']);
  });
  it('gives up with the last error', async () => {
    const r = await probeAiQuery(
      () => Promise.resolve('x'),
      () => Promise.reject(new Error('boom')),
      { maxRetries: 1 },
    );
    expect(r).toEqual({ ok: false, lastError: 'boom', attempts: 2 });
  });
});
