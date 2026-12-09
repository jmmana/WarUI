import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F16',
  title: 'Sparkline Highlights: Min, Max, Last and Negative',
  description:
    'Highlight minimum, maximum, first and last; shade a normal range.',
  expectedBehavior:
    'Highlighted bars change color and the label reads the range.',
  code: '  data: days, width: 260, height: 36, sparkline: { highlight: { min: true, max: true, last: true }, band: [40, 90] },',
  props: {
    data: days,
    width: 260,
    height: 36,
    sparkline: {
      highlight: { min: true, max: true, last: true },
      band: [40, 90],
    },
  },
});
