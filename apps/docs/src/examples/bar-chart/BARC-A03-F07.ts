import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F07',
  title: 'Wide-format columns',
  description: 'Each listed column is a series.',
  expectedBehavior: 'Sales and costs are grouped.',
  code: "  valueFields: ['sales', 'costs'], legend: true,",
  props: { valueFields: ['sales', 'costs'], legend: true },
});
