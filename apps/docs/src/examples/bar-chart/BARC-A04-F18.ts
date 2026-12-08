import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F18',
  title: 'Interactive category labels',
  description: 'Labels are one tab stop and emit events.',
  expectedBehavior:
    'Tab to the labels, move with arrows, press Enter; the event appears below.',
  code: "  categoryAxis: { interactive: true }, onEvent: 'war-category-click',",
  props: {
    categoryAxis: { interactive: true },
    onEvent: 'war-category-click',
  },
});
