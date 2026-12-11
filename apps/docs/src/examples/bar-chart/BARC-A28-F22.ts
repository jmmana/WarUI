import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F22',
  title: 'Machine-readable live-example control schema',
  description: 'Knobs are generated from WarBarChart.demo.demoSchema.',
  expectedBehavior: 'Every knob has a label and description from the schema.',
  code: '  // WarBarChart.demo.demoSchema',
  props: {
    data: [
      { month: 'Jan', q1: 20, q2: 12 },
      { month: 'Feb', q1: 25, q2: 18 },
    ],
    categoryKey: 'month',
    valueKey: 'q1',
  },
});
