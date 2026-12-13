import { describe, expect, it } from 'vitest';
import {
  planGridUpgrade,
  type WarGridUpgradeStep,
} from './upgrade-codemods.js';

describe('upgrade codemods', () => {
  it('chains renames and flags removals', () => {
    const steps: WarGridUpgradeStep[] = [
      { from: 1, to: 2, renames: { a: 'b' }, removed: ['x'] },
      { from: 2, to: 3, renames: { b: 'c' }, removed: [] },
    ];
    const r = planGridUpgrade({ a: 1, x: 2 }, steps, 1, 3);
    expect(r.options).toEqual({ x: 2, c: 1 });
    expect(r.changed).toEqual(['a -> b', 'b -> c']);
    expect(r.flagged).toEqual(['x']);
  });
  it('ignores steps outside the range', () => {
    expect(
      planGridUpgrade(
        { a: 1 },
        [{ from: 2, to: 3, renames: { a: 'b' }, removed: [] }],
        1,
        2,
      ).changed,
    ).toEqual([]);
  });
});
