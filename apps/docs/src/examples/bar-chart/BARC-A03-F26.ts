import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F26',
  title: 'Data validation and schema diagnostics panel',
  description: 'A schema flags a duplicate key and a wrong type in warn mode.',
  expectedBehavior:
    'The panel lists each issue once, grouped by kind, with its row.',
  code: "  schema: { fields: { sales: { type: 'number' } }, key: 'month' }, validation: 'warn', debugPanel: true,",
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Jan', sales: 78 },
      { month: 'Mar', sales: '61' },
    ],
    schema: { fields: { sales: { type: 'number' } }, key: 'month' },
    validation: 'warn',
    debugPanel: true,
  },
});
