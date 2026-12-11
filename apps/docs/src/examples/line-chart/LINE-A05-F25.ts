import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F25',
  title: 'High contrast markers',
  description: 'Distinct shapes and system colours in forced colors.',
  expectedBehavior: 'Each series has its own shape and an outline.',
  code: '  markers: { highContrast: true },',
  props: {
    series: [
      { yField: 'net', name: 'Net' },
      { yField: 'cost', name: 'Cost' },
    ],
    markers: { highContrast: true },
    setup: (chart, target) => {},
  },
});
