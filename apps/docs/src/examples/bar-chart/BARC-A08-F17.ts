import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F17',
  title: 'Keyboard legend',
  description: 'Entries are buttons with arrow navigation.',
  expectedBehavior:
    'Tab into the legend, move with arrows, Home and End, toggle with Enter or Space.',
  code: "  data: [{ month: 'Jan', a: 12, b: 19, c: 7, d: 14, e: 9, f: 11 }, { month: 'Feb', a: 18, b: 9, c: 12, d: 6, e: 15, f: 8 }], series: [{ key: 'a', label: 'Web' }, { key: 'b', label: 'Store' }, { key: 'c', label: 'Phone' }, { key: 'd', label: 'Partners' }, { key: 'e', label: 'Market' }, { key: 'f', label: 'Other' }], legend: true,",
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
    legend: true,
  },
});
