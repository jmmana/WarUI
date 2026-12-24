import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F23',
  title: 'Pixel aligned strokes',
  description:
    'With `crisp`, straight stretches sit on whole device pixels (moved half a pixel at most), step corners stay square, and the line is placed again when the screen density changes. Smoothed curves are never moved.',
  expectedBehavior: 'Step lines render with sharp, square corners.',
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
