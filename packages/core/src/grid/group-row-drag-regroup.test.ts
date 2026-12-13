import { describe, expect, it } from 'vitest';
import { gridRegroupRow } from './group-row-drag-regroup.js';

const rows = [
  { id: 1, team: 'A', city: 'X' },
  { id: 2, team: 'B', city: 'Y' },
];
describe('regroup', () => {
  it('copies target values for every level', () => {
    const r = gridRegroupRow(
      rows,
      0,
      { team: 'B', city: 'Y' },
      { levels: ['team', 'city'] },
    );
    expect(r.rows[0]).toEqual({ id: 1, team: 'B', city: 'Y' });
    expect(r.emptiedGroups).toEqual(['A/X']);
  });
  it('cancel leaves data unchanged', () => {
    const r = gridRegroupRow(
      rows,
      0,
      { team: 'B' },
      { levels: ['team'], beforeRegroup: () => false },
    );
    expect(r.cancelled).toBe(true);
    expect(r.rows).toBe(rows);
  });
});
