import { describe, expect, it } from 'vitest';
import { GridDashAdapter } from './dash-adapter.js';

const rows = () => [
  { id: 'a', amt: 10 },
  { id: 'b', amt: 5 },
];
describe('dash adapter', () => {
  it('one delta carries key, column, value and revision', () => {
    const d = new GridDashAdapter(rows());
    expect(d.edit('a', 'amt', 20)).toEqual({
      key: 'a',
      column: 'amt',
      value: 20,
      revision: 1,
    });
    expect(d.deltas).toHaveLength(1);
  });
  it('callback total follows the accepted edit', () => {
    const d = new GridDashAdapter(rows());
    d.edit('a', 'amt', 20);
    expect(d.total('amt')).toBe(25);
  });
  it('older revisions do not overwrite newer data', () => {
    const d = new GridDashAdapter(rows());
    d.edit('a', 'amt', 20);
    d.edit('b', 'amt', 7);
    expect(d.applyResponse(1, rows())).toBe(false);
    expect(d.total('amt')).toBe(27);
    expect(d.applyResponse(2, [{ id: 'a', amt: 1 }])).toBe(true);
  });
});
