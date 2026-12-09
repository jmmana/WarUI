import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F17',
  title: 'Per level settings',
  description: 'Each depth can change orientation.',
  expectedBehavior: 'Drill into Europe: bars turn horizontal.',
  code: "  data: regions, drilldown: { enabled: true, levels: [{ orientation: 'horizontal' }] },",
  props: {
    data: regions,
    drilldown: { enabled: true, levels: [{ orientation: 'horizontal' }] },
  },
});
