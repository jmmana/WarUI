import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F05',
  title: 'Legend spacing and size',
  description: 'Gaps, padding and a width limit.',
  expectedBehavior:
    'Entries are spaced 24px apart inside a legend at most 320px wide.',
  code: "  data: [{ month: 'Jan', a: 12, b: 19, c: 7, d: 14, e: 9, f: 11 }, { month: 'Feb', a: 18, b: 9, c: 12, d: 6, e: 15, f: 8 }], series: [{ key: 'a', label: 'Web' }, { key: 'b', label: 'Store' }, { key: 'c', label: 'Phone' }, { key: 'd', label: 'Partners' }, { key: 'e', label: 'Market' }, { key: 'f', label: 'Other' }], legend: { itemGap: 24, rowGap: 8, padding: 8, maxWidth: 320 },",
  props: {
    data: [
      { month: 'Jan', a: 12, b: 19, c: 7, d: 14, e: 9, f: 11 },
      { month: 'Feb', a: 18, b: 9, c: 12, d: 6, e: 15, f: 8 },
    ],
    series: [
      { key: 'a', label: 'Web' },
      { key: 'b', label: 'Store' },
      { key: 'c', label: 'Phone' },
      { key: 'd', label: 'Partners' },
      { key: 'e', label: 'Market' },
      { key: 'f', label: 'Other' },
    ],
    legend: { itemGap: 24, rowGap: 8, padding: 8, maxWidth: 320 },
  },
});
