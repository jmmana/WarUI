import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F21',
  title: 'Fill custom properties',
  description: 'Override --war-linechart-area-N in CSS.',
  expectedBehavior: 'The fill reads the custom property first.',
  code: '  /* --war-linechart-area-1: ... */',
  props: {
    series: [{ yField: 'net', name: 'Net', area: true }],
    setup: (chart, target) => {},
  },
});
