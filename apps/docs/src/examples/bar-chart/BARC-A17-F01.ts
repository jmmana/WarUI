import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F01',
  title: 'Accessible name and description',
  description: 'Name and describe the chart.',
  expectedBehavior: 'Screen readers announce both.',
  code: "  label: 'Sales by month',\n  description: 'Units sold, in thousands.',",
  props: {
    label: 'Sales by month',
    description: 'Units sold, in thousands.',
  },
});
