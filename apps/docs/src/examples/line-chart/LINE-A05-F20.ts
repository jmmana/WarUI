import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F20',
  title: 'Minimum and maximum',
  description: 'Find and emphasise extreme values.',
  expectedBehavior: 'The lowest and highest months stand out.',
  code: '  markers: { highlight: { min: true, max: true } },',
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        markers: { highlight: { min: true, max: true, scale: 2 } },
      },
    ],
    setup: (chart, target) => {},
  },
});
