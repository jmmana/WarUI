import { describe, expect, it } from 'vitest';
import { createGridTestIds } from './test-ids.js';

describe('test ids', () => {
  it('builds ids with defaults and overrides', () => {
    expect(createGridTestIds().cell('1', 'a')).toEqual({
      'data-testid': 'grid-cell-1-a',
    });
    expect(
      createGridTestIds({ attribute: 'data-qa', prefix: 'g' }).header('n'),
    ).toEqual({ 'data-qa': 'g-header-n' });
  });
  it('emits nothing when disabled', () => {
    expect(createGridTestIds(false).row('1')).toEqual({});
  });
});
