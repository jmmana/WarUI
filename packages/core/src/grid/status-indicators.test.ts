import { describe, expect, it } from 'vitest';
import { getGridIndicator } from './status-indicators.js';

describe('status indicators', () => {
  const bands = [
    { max: 90, status: 'warn' as const, label: 'Watch' },
    { max: 50, status: 'good' as const, label: 'OK' },
    { max: 100, status: 'bad' as const, label: 'Critical' },
  ];
  it('picks the first band at or above the value', () => {
    expect(getGridIndicator(30, bands)?.status).toBe('good');
    expect(getGridIndicator(70, bands)?.status).toBe('warn');
    expect(getGridIndicator(999, bands)?.status).toBe('bad');
    expect(getGridIndicator(1, [])).toBeUndefined();
  });
});
