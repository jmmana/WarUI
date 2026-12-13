import { describe, expect, it } from 'vitest';
import {
  gridIsStripedRow,
  gridRestoreStripes,
  gridSerializeStripes,
  gridStripeStyle,
} from './row-stripes.js';

describe('row stripes', () => {
  it('period 2 stripes every other visible row', () =>
    expect([0, 1, 2, 3].map((i) => gridIsStripedRow(i, { period: 2 }))).toEqual(
      [false, true, false, true],
    ));
  it('period 3', () =>
    expect(
      [0, 1, 2, 3, 4, 5].filter((i) => gridIsStripedRow(i, { period: 3 })),
    ).toEqual([2, 5]));
  it('style and state', () => {
    expect(gridStripeStyle({ period: 2 })['--war-row-stripe-bg']).toBe(
      'var(--war-color-surface-2)',
    );
    expect(
      gridRestoreStripes(
        gridSerializeStripes({ period: 4, color: 'var(--x)' }),
      ),
    ).toEqual({ period: 4, color: 'var(--x)' });
  });
});
