import { describe, expect, it } from 'vitest';
import {
  buildConformanceReport,
  conformanceReportJson,
  filterConformanceReport,
} from './conformance-report.js';

const report = buildConformanceReport(
  '1.2.0',
  ['NVDA 2025.1 on Firefox 140'],
  [
    {
      id: '1.4.3',
      name: 'Contrast (Minimum)',
      level: 'AA',
      result: 'supports',
    },
    { id: '2.1.1', name: 'Keyboard', level: 'A', result: 'supports' },
    {
      id: '2.5.8',
      name: 'Target Size (Minimum)',
      level: 'AA',
      result: 'partially-supports',
      issue: '#42',
    },
    {
      id: '1.3.1',
      name: 'Info and Relationships',
      level: 'A',
      result: 'does-not-support',
    },
  ],
);

describe('conformance report', () => {
  it('counts results per level and lists open issues with a ticket', () => {
    expect(report.totals.AA.supports).toBe(1);
    expect(report.totals.A['does-not-support']).toBe(1);
    expect(report.openIssues).toEqual([{ criterion: '2.5.8', issue: '#42' }]);
  });
  it('filters without changing the totals', () => {
    expect(filterConformanceReport(report, { level: 'A' })).toHaveLength(2);
    expect(
      filterConformanceReport(report, { result: 'supports', level: 'AA' }).map(
        (c) => c.id,
      ),
    ).toEqual(['1.4.3']);
    expect(report.totals.A.supports).toBe(1);
  });
  it('serialises the same data', () => {
    const parsed = JSON.parse(conformanceReportJson(report)) as typeof report;
    expect(parsed.criteria).toHaveLength(4);
    expect(parsed.version).toBe('1.2.0');
  });
});
