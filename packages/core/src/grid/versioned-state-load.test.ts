import { describe, expect, it } from 'vitest';
import { loadVersionedState } from './versioned-state-load.js';

const migrations = {
  1: (s: Record<string, unknown>) => ({ ...s, customer: s.cust }),
  2: (s: Record<string, unknown>) => Promise.resolve({ ...s, ready: true }),
};

describe('loadVersionedState', () => {
  it('runs migrations in order once', async () => {
    const r = await loadVersionedState(
      '{"version":1,"cust":"x"}',
      3,
      migrations,
    );
    expect(r.trace).toEqual(['1 -> 2', '2 -> 3']);
    expect(r.state.ready).toBe(true);
    expect(r.state.version).toBe(3);
  });
  it('rejects future versions', async () => {
    const r = await loadVersionedState('{"version":9}', 3, migrations, {
      d: 1,
    });
    expect(r.error).toMatch(/newer/);
    expect(r.state).toEqual({ d: 1 });
  });
  it('falls back on a failing migration', async () => {
    const r = await loadVersionedState('{"version":1}', 3, {
      ...migrations,
      2: () => {
        throw new Error('boom');
      },
    });
    expect(r.error).toMatch(/2 -> 3 failed: boom/);
  });
  it('handles corrupt json and missing version', async () => {
    expect((await loadVersionedState('{oops', 3, migrations)).error).toMatch(
      /JSON/,
    );
    expect((await loadVersionedState('{}', 1, migrations)).trace).toEqual([]);
  });
});
