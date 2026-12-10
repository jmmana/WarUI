import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F26',
  title: 'Lifecycle, resize and leak-free teardown',
  description: 'destroy() removes listeners and children.',
  expectedBehavior: 'No nodes or handlers remain after destroy.',
  code: '  // chart.destroy()',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
