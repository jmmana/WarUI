import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F01',
  title: 'One series from records',
  description: 'Map an x field and a y field.',
  expectedBehavior: 'A single line is drawn from the net field.',
  code: "  series: [{ yField: 'net' }],",
  props: {
    series: [{ yField: 'net', name: 'Net sales' }],
    setup: (chart, target) => {},
  },
});
