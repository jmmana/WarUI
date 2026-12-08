import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F19',
  title: 'Filter transform',
  description: 'Keep records that match every rule.',
  expectedBehavior: 'Only months with sales above 50 remain.',
  code: "  filter: [{ field: 'sales', op: 'gt', value: 50 }],",
  props: { filter: [{ field: 'sales', op: 'gt', value: 50 }] },
});
