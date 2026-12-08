import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F04',
  title: 'Legend flow and columns',
  description: 'Entries wrap in a three column grid.',
  expectedBehavior: 'Six series are listed in three columns.',
  code: "  data: [{ month: 'Jan', a: 12, b: 19, c: 7, d: 14, e: 9, f: 11 }, { month: 'Feb', a: 18, b: 9, c: 12, d: 6, e: 15, f: 8 }], series: [{ key: 'a', label: 'Web' }, { key: 'b', label: 'Store' }, { key: 'c', label: 'Phone' }, { key: 'd', label: 'Partners' }, { key: 'e', label: 'Market' }, { key: 'f', label: 'Other' }], legend: { columns: 3 },",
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
    legend: { columns: 3 },
  },
});
