import { describe, expect, it } from 'vitest';
import { buildGridKpiTiles } from './kpi-summary.js';

describe('kpi summary', () => {
  const rows = [
    { region: 'EU', amount: 10 },
    { region: 'EU', amount: 20 },
    { region: 'US', amount: 5 },
  ];
  it('aggregates overall and split', () => {
    expect(
      buildGridKpiTiles(rows, [{ field: 'amount', aggregate: 'sum' }])[0]
        ?.values[0]?.value,
    ).toBe(35);
    const t = buildGridKpiTiles(
      rows,
      [
        { field: 'amount', aggregate: 'avg' },
        { field: 'amount', aggregate: 'count' },
      ],
      'region',
    );
    expect(t.map((x) => x.key)).toEqual(['EU', 'US']);
    expect(t[0]?.values.map((v) => v.value)).toEqual([15, 2]);
  });
});
