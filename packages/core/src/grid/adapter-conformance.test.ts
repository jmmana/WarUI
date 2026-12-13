import { describe, expect, it } from 'vitest';
import {
  gridRunConformance,
  type GridAdapterDriver,
} from './adapter-conformance.js';

const makeDriver = (name: string, broken = false): GridAdapterDriver => {
  let rows: string[] = [];
  return {
    name,
    mount: (r) => {
      rows = r.map((x) => String(x.id));
    },
    sort: () => {
      if (!broken) rows = [...rows].sort();
    },
    visibleKeys: () => rows,
    destroy: () => {
      rows = [];
    },
  };
};
describe('conformance', () => {
  it('passes for a correct driver', () =>
    expect(gridRunConformance(makeDriver('ok')).failed).toEqual([]));
  it('reports failures', () =>
    expect(gridRunConformance(makeDriver('bad', true)).failed).toEqual([
      'sort-ascending',
    ]));
  it('skips need justification and an issue', () => {
    const cases = [
      {
        id: 'x',
        skip: { reason: 'not supported', issue: 'ISSUE-1' },
        run: () => false,
      },
      { id: 'y', skip: { reason: '', issue: '' }, run: () => false },
    ];
    const r = gridRunConformance(makeDriver('ok'), cases);
    expect(r.skipped).toHaveLength(1);
    expect(r.failed[0]).toContain('without justification');
  });
});
