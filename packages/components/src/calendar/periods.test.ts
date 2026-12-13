import { describe, expect, it } from 'vitest';
import {
  calendarAlignDate,
  calendarCanNavigate,
  calendarClampToRange,
  calendarFiscalYearOf,
  calendarFiscalYearRange,
  calendarInValidRange,
  calendarQuarterOf,
  calendarQuarterTitle,
  calendarRollingRange,
  calendarShiftQuarter,
  calendarStepDate,
} from './periods.js';
import {
  calendarHeatmapAggregate,
  calendarHeatmapLegend,
  calendarHeatmapLevel,
  calendarHeatmapLevels,
  calendarHeatmapThresholds,
} from './heatmap.js';

describe('quarters (CALE-A04-F08)', () => {
  it('maps February 2025 to Q1 2025 spanning Jan-Mar', () => {
    const q = calendarQuarterOf(new Date(2025, 1, 14));
    expect(q.quarter).toBe(1);
    expect(q.start).toEqual(new Date(2025, 0, 1));
    expect(q.end).toEqual(new Date(2025, 3, 1));
    expect(calendarQuarterTitle(new Date(2025, 1, 14))).toBe('Q1 2025');
    expect(calendarQuarterTitle(new Date(2025, 1, 14), 'Quarter {q}, {yyyy}')).toBe('Quarter 1, 2025');
  });
  it('wraps years when shifting', () => {
    expect(calendarShiftQuarter(new Date(2025, 10, 5), 1)).toEqual(new Date(2026, 1, 1));
    expect(calendarShiftQuarter(new Date(2025, 1, 5), -1)).toEqual(new Date(2024, 10, 1));
  });
});

describe('fiscal year (CALE-A04-F09)', () => {
  const o = { fiscalYearStartMonth: 4, fiscalYearNaming: 'endYear' as const };
  it('names Apr 2025 - Mar 2026 FY2026 with Q1 starting in April', () => {
    expect(calendarFiscalYearOf(new Date(2025, 3, 1), o)).toBe(2026);
    expect(calendarFiscalYearOf(new Date(2026, 2, 31), o)).toBe(2026);
    expect(calendarFiscalYearOf(new Date(2025, 3, 1), { ...o, fiscalYearNaming: 'startYear' })).toBe(2025);
    expect(calendarFiscalYearRange(new Date(2025, 8, 1), o).start).toEqual(new Date(2025, 3, 1));
    const q = calendarQuarterOf(new Date(2025, 4, 10), o);
    expect(q.quarter).toBe(1);
    expect(q.start).toEqual(new Date(2025, 3, 1));
    expect(calendarQuarterTitle(new Date(2026, 0, 3), 'FY{yyyy} Q{q}', o)).toBe('FY2026 Q4');
  });
});

describe('duration, increment, alignment (CALE-A04-F12)', () => {
  it('shows 4 weeks stepping 1 week so ranges overlap', () => {
    const a = calendarRollingRange(new Date(2025, 5, 11), { value: 4, unit: 'week' }, 'week', 1);
    expect(a.start).toEqual(new Date(2025, 5, 9));
    expect(a.end).toEqual(new Date(2025, 6, 7));
    const next = calendarRollingRange(calendarStepDate(a.start, { value: 1, unit: 'week' }, 1), { value: 4, unit: 'week' }, 'week', 1);
    expect(next.start).toEqual(new Date(2025, 5, 16));
    expect(next.start < a.end).toBe(true);
  });
  it('aligns to month and day', () => {
    expect(calendarAlignDate(new Date(2025, 5, 11, 15), 'month')).toEqual(new Date(2025, 5, 1));
    expect(calendarAlignDate(new Date(2025, 5, 11, 15), 'day')).toEqual(new Date(2025, 5, 11));
  });
});

describe('valid range (CALE-A04-F13)', () => {
  const range = { start: new Date(2025, 0, 1), end: new Date(2025, 6, 1) };
  it('blocks navigation outside and clamps', () => {
    expect(calendarInValidRange(new Date(2024, 11, 31), range)).toBe(false);
    expect(calendarCanNavigate(new Date(2024, 0, 1), new Date(2025, 0, 1), range)).toBe(false);
    expect(calendarCanNavigate(new Date(2025, 5, 1), new Date(2025, 6, 1), range)).toBe(true);
    expect(calendarCanNavigate(new Date(2025, 6, 1), new Date(2025, 7, 1), range)).toBe(false);
    expect(calendarClampToRange(new Date(2030, 0, 1), range)).toEqual(new Date(2025, 5, 30));
    expect(calendarClampToRange(new Date(2020, 0, 1), range)).toEqual(range.start);
  });
});

describe('heatmap (CALE-A04-F18/F19/F20)', () => {
  it('aggregates multi-day events per day', () => {
    const c = calendarHeatmapAggregate([
      { start: new Date(2025, 0, 1, 9), end: new Date(2025, 0, 1, 10) },
      { start: new Date(2025, 0, 1, 12) },
      { start: new Date(2025, 0, 1, 20), end: new Date(2025, 0, 3, 0) },
    ]);
    expect(c.get('2025-01-01')).toBe(3);
    expect(c.get('2025-01-02')).toBe(1);
    expect(c.has('2025-01-03')).toBe(false);
  });
  it('buckets with thresholds and describes them in a legend', () => {
    const t = calendarHeatmapThresholds(12, 4);
    expect(t).toEqual([3, 6, 9]);
    expect(calendarHeatmapLevel(0, t)).toBe(0);
    expect(calendarHeatmapLevel(1, t)).toBe(1);
    expect(calendarHeatmapLevel(6, t)).toBe(3);
    expect(calendarHeatmapLevel(99, t)).toBe(4);
    expect(calendarHeatmapLegend(t).map((l) => l.label)).toEqual(['0', '1-2', '3-5', '6-8', '9+']);
  });
  it('accepts an external dataset', () => {
    const levels = calendarHeatmapLevels({ '2025-01-01': 5, '2025-01-02': 0 }, [3, 6]);
    expect(levels.get('2025-01-01')).toBe(2);
    expect(levels.get('2025-01-02')).toBe(0);
  });
});
