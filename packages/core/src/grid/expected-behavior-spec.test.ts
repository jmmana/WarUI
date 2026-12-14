import { describe, expect, it } from 'vitest';
import { runGridBehaviorSpec } from './expected-behavior-spec.js';

describe('behaviour spec', () => {
  it('runs steps in order', () => {
    const r = runGridBehaviorSpec({ n: 0 }, [
      {
        action: 'inc',
        apply: (s) => ({ n: Number(s.n) + 1 }),
        assert: (s) => s.n === 1,
      },
      { action: 'wrong', assert: (s) => s.n === 5 },
    ]);
    expect(r.passed).toBe(false);
    expect(r.results.map((x) => x.passed)).toEqual([true, false]);
  });
});
