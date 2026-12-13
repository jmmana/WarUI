import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F25',
  title: 'Tick label collision handling',
  description:
    'Long currency tick labels on a narrow horizontal chart are thinned, rotated or truncated.',
  expectedBehavior:
    'No visible labels overlap; thin keeps ticks and the end labels stay.',
  code: "  orientation: 'horizontal', valueAxis: { labelOverlap: 'thin', keepEndLabels: true },",
  props: {
    data: [
      { month: 'North', sales: 5000000 },
      { month: 'South', sales: 9000000 },
    ],
    orientation: 'horizontal',
    width: 260,
    tickCount: 9,
    currency: 'USD',
    valueAxis: { labelOverlap: 'thin', keepEndLabels: true },
  },
});
