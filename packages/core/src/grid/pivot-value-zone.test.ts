import { describe, expect, it } from 'vitest';
import {
  gridPivotCellValue,
  gridPivotDisplay,
  gridRegisterPivotAggFunc,
  gridValidatePivotValues,
} from './pivot-value-zone.js';

const rows = [
  { r: 'N', c: 'a', v: 10 },
  { r: 'N', c: 'a', v: 20 },
  { r: 'N', c: 'b', v: 60 },
  { r: 'S', c: 'a', v: 5 },
];
const cfg = { rowFields: ['r'], colFields: ['c'] };
describe('pivot value zone', () => {
  it('built-ins match reference', () => {
    const v = (aggFunc: string) =>
      gridPivotCellValue(rows, cfg, { field: 'v', aggFunc }, ['N'], []);
    expect([
      v('sum'),
      v('count'),
      v('min'),
      v('max'),
      v('countDistinct'),
    ]).toEqual([90, 3, 10, 60, 3]);
  });
  it('average from leaf rows, not average of averages', () => {
    expect(
      gridPivotCellValue(rows, cfg, { field: 'v', aggFunc: 'avg' }, ['N'], []),
    ).toBe(30);
  });
  it('custom receives values and context', () => {
    gridRegisterPivotAggFunc(
      'spread',
      (vals, ctx) => Math.max(...vals) - Math.min(...vals) + ctx.rowPath.length,
    );
    expect(
      gridPivotCellValue(
        rows,
        cfg,
        { field: 'v', aggFunc: 'spread' },
        ['N'],
        [],
      ),
    ).toBe(51);
  });
  it('duplicate pairs need labels', () => {
    expect(
      gridValidatePivotValues([
        { field: 'v', aggFunc: 'sum' },
        { field: 'v', aggFunc: 'sum' },
      ]),
    ).toHaveLength(1);
    expect(
      gridValidatePivotValues([
        { field: 'v', aggFunc: 'sum', label: 'A' },
        { field: 'v', aggFunc: 'sum', label: 'B' },
      ]),
    ).toEqual([]);
  });
  it('formatter is display only', () =>
    expect(
      gridPivotDisplay(1234, {
        field: 'v',
        aggFunc: 'sum',
        valueFormatter: (n) => `$${n}`,
      }),
    ).toBe('$1234'));
});
