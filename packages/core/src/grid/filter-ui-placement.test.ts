import { describe, expect, it } from 'vitest';
import { resolveGridFilterUi } from './filter-ui-placement.js';

describe('filter ui placement', () => {
  it('defaults by type', () => {
    expect(resolveGridFilterUi({ type: 'number' })).toEqual({
      ui: 'range',
      placement: 'row',
      showOperator: true,
    });
    expect(resolveGridFilterUi({ type: 'boolean' }).showOperator).toBe(false);
  });
  it('explicit settings win', () => {
    expect(
      resolveGridFilterUi({
        type: 'number',
        filterUi: 'select',
        filterPlacement: 'sidebar',
        operatorControl: true,
      }),
    ).toEqual({ ui: 'select', placement: 'sidebar', showOperator: true });
  });
});
