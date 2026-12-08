import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F15',
  title: 'Paged legend',
  description: 'Two entries per page.',
  expectedBehavior: 'Use the arrows to reach the other series.',
  code: "  data: [{ month: 'Jan', a: 12, b: 19, c: 7, d: 14, e: 9, f: 11 }, { month: 'Feb', a: 18, b: 9, c: 12, d: 6, e: 15, f: 8 }], series: [{ key: 'a', label: 'Web' }, { key: 'b', label: 'Store' }, { key: 'c', label: 'Phone' }, { key: 'd', label: 'Partners' }, { key: 'e', label: 'Market' }, { key: 'f', label: 'Other' }], legend: { overflow: 'paginate', pageSize: 2 },",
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
    legend: { overflow: 'paginate', pageSize: 2 },
  },
});
