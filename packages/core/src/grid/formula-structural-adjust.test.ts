import { describe, expect, it } from 'vitest';
import { adjustFormulaReferences } from './formula-structural-adjust.js';

describe('structural adjustment', () => {
  it('shifts on insert', () => {
    expect(
      adjustFormulaReferences('=A2+B5', {
        axis: 'row',
        at: 3,
        count: 2,
        kind: 'insert',
      }),
    ).toBe('=A2+B7');
    expect(
      adjustFormulaReferences('=A1+C1', {
        axis: 'column',
        at: 2,
        count: 1,
        kind: 'insert',
      }),
    ).toBe('=A1+D1');
  });
  it('shifts on remove and flags removed targets', () => {
    expect(
      adjustFormulaReferences('=A5+A2', {
        axis: 'row',
        at: 3,
        count: 1,
        kind: 'remove',
      }),
    ).toBe('=A4+A2');
    expect(
      adjustFormulaReferences('=A3', {
        axis: 'row',
        at: 3,
        count: 1,
        kind: 'remove',
      }),
    ).toBe('=#REF!');
  });
  it('keeps absolute markers', () => {
    expect(
      adjustFormulaReferences('=$A$5', {
        axis: 'row',
        at: 1,
        count: 1,
        kind: 'insert',
      }),
    ).toBe('=$A$6');
  });
});
