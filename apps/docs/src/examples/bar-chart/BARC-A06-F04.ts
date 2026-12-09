import { barChartExample, mixed } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F04',
  title: 'Zero line and grid layering',
  description: 'Zero line and grid layering.',
  expectedBehavior:
    'The zero line is strong and the grid is drawn over the bars.',
  code: "  data: mixed, gridLines: { value: { major: { visible: true } }, zeroLine: { visible: true }, layer: 'above' },",
  props: {
    data: mixed,
    gridLines: {
      value: { major: { visible: true } },
      zeroLine: { visible: true },
      layer: 'above',
    },
  },
});
