import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F04',
  title: 'Domain padding',
  description: 'Extra room at each end.',
  expectedBehavior: 'Ten percent above and 24 pixels below.',
  code: `  yAxis: { padding: { end: 24, unit: 'pixel' }, nice: false }`,
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { padding: { end: 24, unit: 'pixel' }, nice: false },
  },
});
