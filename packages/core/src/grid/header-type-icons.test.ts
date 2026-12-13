import { describe, expect, it } from 'vitest';
import { getGridColumnTypeIndicator } from './header-type-icons.js';

describe('header type icons', () => {
  it('resolves icons, overrides and hides', () => {
    expect(getGridColumnTypeIndicator('number')).toEqual({
      icon: 'hash',
      label: 'Number column',
    });
    expect(getGridColumnTypeIndicator('date', { date: 'clock' })?.icon).toBe(
      'clock',
    );
    expect(getGridColumnTypeIndicator('weird')?.icon).toBe('circle');
    expect(getGridColumnTypeIndicator('number', {}, false)).toBeUndefined();
  });
});
