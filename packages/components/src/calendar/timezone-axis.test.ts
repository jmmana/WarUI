import { describe, expect, it } from 'vitest';
import { calendarSecondaryAxisLabels, calendarSwapPrimaryZone } from './timezone-axis.js';

describe('secondary time-zone axis (CALE-A03-F24)', () => {
  const instant = new Date(Date.UTC(2025, 0, 15, 22, 30));
  it('shows wall-clock time per zone and tags day changes', () => {
    const labels = calendarSecondaryAxisLabels(instant, 'Europe/London', [
      { timeZone: 'America/New_York', label: 'NYC' },
      { timeZone: 'Asia/Tokyo' },
    ]);
    expect(labels[0]).toEqual({ zone: 'America/New_York', label: 'NYC', time: '17:30', dateTag: null });
    expect(labels[1]).toEqual({ zone: 'Asia/Tokyo', label: 'Asia/Tokyo', time: '07:30', dateTag: '2025-01-16' });
  });
  it('swaps the primary zone with a secondary', () => {
    const r = calendarSwapPrimaryZone('Europe/London', [{ timeZone: 'Asia/Tokyo' }, { timeZone: 'UTC' }], 0);
    expect(r.primary).toBe('Asia/Tokyo');
    expect(r.zones.map((z) => z.timeZone)).toEqual(['Europe/London', 'UTC']);
  });
});
