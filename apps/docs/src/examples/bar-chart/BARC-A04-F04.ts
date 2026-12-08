import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F04',
  title: 'Axis position',
  description: 'The category labels move above the columns.',
  expectedBehavior:
    'Month names sit on top of the plot with tick marks pointing up.',
  code: "  categoryAxis: { position: 'top', ticks: 'center', line: true },",
  props: {
    categoryAxis: { position: 'top', ticks: 'center', line: true },
  },
});
