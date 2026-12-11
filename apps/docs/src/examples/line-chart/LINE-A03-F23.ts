import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F23',
  title: 'Pixel aligned strokes',
  description: 'Crisp edges for step lines.',
  expectedBehavior: 'Step lines render with crisp edges.',
  code: '  stroke: { crisp: true },',
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        curve: 'stepAfter',
        stroke: { crisp: true },
      },
    ],
    setup: (chart, target) => {},
  },
});
