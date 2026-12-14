import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F19',
  title: 'First and last points',
  description: 'Emphasise the ends of each series.',
  expectedBehavior: 'Larger markers at the first and last month.',
  code: '  markers: { highlight: { first: true, last: true } },',
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        markers: { highlight: { first: true, last: true, scale: 2 } },
      },
    ],
    setup: (chart, target) => {},
  },
});
