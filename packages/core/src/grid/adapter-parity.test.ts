import { describe, expect, it } from 'vitest';
import { compareGridAdapterParity } from './adapter-parity.js';

describe('adapter parity', () => {
  it('reports differing scenarios', () => {
    const r = compareGridAdapterParity(
      { adapter: 'core', outputs: { sort: [1, 2], filter: 3 } },
      [
        { adapter: 'react', outputs: { sort: [1, 2], filter: 3 } },
        { adapter: 'vue', outputs: { sort: [2, 1], filter: 3 } },
      ],
    );
    expect(r.ok).toBe(false);
    expect(r.diffs).toEqual([{ adapter: 'vue', scenario: 'sort' }]);
  });
});
