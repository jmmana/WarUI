import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F17',
  title: 'Win/Loss Sparkline',
  description: 'Win, loss and draw as equal bars.',
  expectedBehavior: 'Wins rise, losses fall and draws stay flat.',
  code: "  data: [1, 1, -1, 0, 1, -1, -1, 1].map((sales, i) => ({ month: `G${i}`, sales })), width: 160, height: 28, sparkline: { mode: 'winloss' },",
  props: {
    data: [1, 1, -1, 0, 1, -1, -1, 1].map((sales, i) => ({
      month: `G${i}`,
      sales,
    })),
    width: 160,
    height: 28,
    sparkline: { mode: 'winloss' },
  },
});
