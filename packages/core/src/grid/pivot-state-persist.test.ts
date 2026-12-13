import { describe, expect, it } from 'vitest';
import {
  gridGetPivotState,
  gridPivotStateVersion,
  gridSetPivotState,
} from './pivot-state-persist.js';

const cfg = {
  rows: ['r'],
  columns: ['c'],
  values: [{ field: 'v', aggFunc: 'sum' }],
};
describe('pivot state', () => {
  it('round trip is idempotent and versioned', () => {
    const s = gridGetPivotState(cfg);
    expect(s.version).toBe(gridPivotStateVersion);
    const back = gridSetPivotState({ ...s }).state;
    expect(back).toEqual(s);
    expect(gridSetPivotState({ ...back }).state).toEqual(s);
  });
  it('migrates v1 and rejects newer', () => {
    expect(
      gridSetPivotState({ version: 1, rowFields: ['r'], values: [] }).state
        .rows,
    ).toEqual(['r']);
    expect(() => gridSetPivotState({ version: 99 })).toThrow(/newer/);
  });
  it('warns on unknown fields; no row data', () => {
    const r = gridSetPivotState({ ...gridGetPivotState(cfg), data: [1, 2, 3] });
    expect(r.warnings).toEqual(['Unknown pivot state field "data" skipped']);
    expect(JSON.stringify(r.state)).not.toContain('data');
  });
});
