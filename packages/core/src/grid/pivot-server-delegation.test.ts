import { describe, expect, it } from 'vitest';
import {
  gridBuildPivotRequest,
  gridRefreshPivotServer,
  gridServerDrillDown,
  gridPivotRequestVersion,
} from './pivot-server-delegation.js';

const calls: string[] = [];
const ds = {
  getPivotRows: () => {
    calls.push('rows');
    return Promise.resolve({
      rows: [{ r: 'N' }],
      resultColumns: ['a'],
      totals: { a: 99 },
    });
  },
  getPivotSourceRows: () => {
    calls.push('source');
    return Promise.resolve([{ id: 1 }]);
  },
};
describe('server pivot', () => {
  it('versioned request with only expanded paths', () => {
    const r = gridBuildPivotRequest(
      {
        rowGroupCols: ['r'],
        pivotCols: ['c'],
        valueCols: [{ field: 'v', aggFunc: 'sum' }],
      },
      [['N']],
    );
    expect(r.version).toBe(gridPivotRequestVersion);
    expect(r.groupKeys).toEqual([[], ['N']]);
  });
  it('totals from server, drill-down separate', async () => {
    const r = await gridRefreshPivotServer(
      ds,
      gridBuildPivotRequest(
        { rowGroupCols: [], pivotCols: [], valueCols: [] },
        [],
      ),
    );
    expect(r.totals).toEqual({ a: 99 });
    expect(await gridServerDrillDown(ds, ['N'], [])).toEqual([{ id: 1 }]);
    expect(calls).toEqual(['rows', 'source']);
  });
});
