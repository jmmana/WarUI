import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F15',
  title: 'Patterns',
  description: 'Tell series apart without color.',
  expectedBehavior: 'Costs are dotted.',
  code: "  series: [{ key: 'sales' }, { key: 'costs', pattern: 'dots' }], legend: true,",
  props: {
    series: [{ key: 'sales' }, { key: 'costs', pattern: 'dots' }],
    legend: true,
  },
});
