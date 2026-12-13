import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F11',
  title: 'Hover marker style',
  description: 'The hovered point grows and shows a halo.',
  expectedBehavior: 'Hover the line to see the halo.',
  code: '  markers: { hover: { size: 14, halo: 5 } },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    markers: { hover: { size: 14, halo: 5 } },
    setup: (chart, target) => {},
  },
});
