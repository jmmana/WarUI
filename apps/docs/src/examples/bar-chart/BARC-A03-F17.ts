import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F17',
  title: 'Date and typed category fields',
  description: 'Shuffled ISO dates are parsed in UTC, sorted and formatted.',
  expectedBehavior: 'Bars run chronologically and labels read like Jan 2024.',
  code: "  categoryType: 'date', categoryFormat: 'MMM YYYY',",
  props: {
    data: [
      { month: '2024-03-01', sales: 61 },
      { month: '2024-01-01', sales: 42 },
      { month: '2024-04-01', sales: 93 },
      { month: '2024-02-01', sales: 78 },
    ],
    categoryType: 'date',
    categoryFormat: 'MMM YYYY',
  },
});
