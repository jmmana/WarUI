import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F25',
  title: 'Long series lists',
  description: 'Only the first rows are listed.',
  expectedBehavior:
    'The shared tooltip lists the three largest series and counts the rest.',
  code: "  data: [{ month: 'Jan', a: 12, b: 19, c: 7, d: 14, e: 9, f: 11 }, { month: 'Feb', a: 18, b: 9, c: 12, d: 6, e: 15, f: 8 }], series: [{ key: 'a', label: 'Web' }, { key: 'b', label: 'Store' }, { key: 'c', label: 'Phone' }, { key: 'd', label: 'Partners' }, { key: 'e', label: 'Market' }, { key: 'f', label: 'Other' }], tooltipMode: 'shared', tooltipOptions: { maxRows: 3, sort: 'desc', moreLabel: (count) => `and ${count} more` },",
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
    tooltipMode: 'shared',
    tooltipOptions: {
      maxRows: 3,
      sort: 'desc',
      moreLabel: (count) => `and ${count} more`,
    },
  },
});
