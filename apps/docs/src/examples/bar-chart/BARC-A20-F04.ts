import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F04',
  title: 'Hit testing on canvas',
  description: 'Hit testing on canvas.',
  expectedBehavior: 'Hover and click painted bars to get their data.',
  code: "  data: many(60), performance: { renderMode: 'canvas' }, onEvent: 'war-bar-click',",
  props: {
    data: many(60),
    performance: { renderMode: 'canvas' },
    onEvent: 'war-bar-click',
  },
});
