import { describe, expect, it } from 'vitest';
import { resolveGridRelativeRange } from './relative-date-filters.js';

describe('relative date filters', () => {
  const ref = new Date(Date.UTC(2026, 0, 15, 9)); // Thursday
  const iso = (r: { start: Date; end: Date }) => [
    r.start.toISOString().slice(0, 10),
    r.end.toISOString().slice(0, 10),
  ];
  it('resolves days and weeks', () => {
    expect(iso(resolveGridRelativeRange('today', ref))).toEqual([
      '2026-01-15',
      '2026-01-16',
    ]);
    expect(iso(resolveGridRelativeRange('yesterday', ref))).toEqual([
      '2026-01-14',
      '2026-01-15',
    ]);
    expect(iso(resolveGridRelativeRange('thisWeek', ref))).toEqual([
      '2026-01-12',
      '2026-01-19',
    ]);
    expect(iso(resolveGridRelativeRange('lastWeek', ref))).toEqual([
      '2026-01-05',
      '2026-01-12',
    ]);
  });
  it('resolves months and rolling windows', () => {
    expect(iso(resolveGridRelativeRange('thisMonth', ref))).toEqual([
      '2026-01-01',
      '2026-02-01',
    ]);
    expect(iso(resolveGridRelativeRange('last7Days', ref))).toEqual([
      '2026-01-09',
      '2026-01-16',
    ]);
  });
});
