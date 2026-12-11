import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F12',
  title: 'Hit radius and snapping',
  description: 'Only activate near a marker.',
  expectedBehavior: 'The tooltip shows only within 10px of a marker.',
  code: '  markers: { snap: false, hitRadius: 10 },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    markers: { snap: false, hitRadius: 10 },
    setup: (chart, target) => {},
  },
});
