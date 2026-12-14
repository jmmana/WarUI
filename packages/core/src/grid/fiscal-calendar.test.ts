import { describe, expect, it } from 'vitest';
import {
  getGridFiscalPeriod,
  resolveGridFiscalRange,
} from './fiscal-calendar.js';

const d = (r: { start: Date; end: Date }) => [
  r.start.toISOString().slice(0, 10),
  r.end.toISOString().slice(0, 10),
];
describe('fiscal calendar', () => {
  it('calendar-year fiscal', () => {
    expect(d(resolveGridFiscalRange(2026, 'Q2'))).toEqual([
      '2026-04-01',
      '2026-07-01',
    ]);
  });
  it('fiscal year starting in April', () => {
    expect(d(resolveGridFiscalRange(2026, 'year', 4))).toEqual([
      '2025-04-01',
      '2026-04-01',
    ]);
    expect(d(resolveGridFiscalRange(2026, 'Q1', 4))).toEqual([
      '2025-04-01',
      '2025-07-01',
    ]);
    expect(getGridFiscalPeriod(new Date(Date.UTC(2025, 4, 10)), 4)).toEqual({
      year: 2026,
      quarter: 1,
    });
    expect(getGridFiscalPeriod(new Date(Date.UTC(2026, 1, 10)), 4)).toEqual({
      year: 2026,
      quarter: 4,
    });
  });
});
