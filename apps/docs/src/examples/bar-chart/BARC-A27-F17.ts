import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F17',
  title: 'Custom Bar Renderer Callback',
  description: 'A callback can draw each bar from its context.',
  expectedBehavior: 'Bars over 60 are rounded pills, the others squares.',
  code: '  barShape: ({ x, y, width, height, value }) => value > 60\n    ? `M${x},${y + height}V${y + width / 2}a${width / 2},${width / 2} 0 0 1 ${width},0V${y + height}Z`\n    : `M${x},${y}h${width}v${height}h${-width}Z`,',
  props: {
    barShape: ({ x, y, width, height, value }) =>
      value > 60
        ? `M${x},${y + height}V${y + width / 2}a${width / 2},${width / 2} 0 0 1 ${width},0V${y + height}Z`
        : `M${x},${y}h${width}v${height}h${-width}Z`,
  },
});
