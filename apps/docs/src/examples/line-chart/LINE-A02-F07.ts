import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F07',
  title: 'Interpolation per series',
  description: 'Each series picks its own curve.',
  expectedBehavior: 'Net steps, cost is smoothed.',
  code: "  series: [{ yField: 'net', curve: 'stepAfter' }, { yField: 'cost', curve: 'natural' }],",
  props: {
    series: [
      { yField: 'net', name: 'Net', curve: 'stepAfter' },
      { yField: 'cost', name: 'Cost', curve: 'natural' },
    ],
    setup: (chart, target) => {},
  },
});
