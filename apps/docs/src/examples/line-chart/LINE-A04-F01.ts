import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F01',
  title: 'Area fill',
  description: 'One option fills down to the baseline.',
  expectedBehavior: 'The net line has a translucent fill.',
  code: "  series: [{ yField: 'net', area: true }],",
  props: {
    series: [{ yField: 'net', name: 'Net', area: true }],
    setup: (chart, target) => {},
  },
});
