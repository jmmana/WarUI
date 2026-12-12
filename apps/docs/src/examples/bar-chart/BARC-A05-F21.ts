import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F21',
  title: 'Single axis break',
  description:
    'The range 100 to 900 is removed so the small bars stay readable next to the outlier.',
  expectedBehavior:
    'A zigzag marks each end of the break and ticks inside it are hidden.',
  code: '  valueAxis: { breaks: [{ from: 100, to: 900, gapSize: 16 }] }, // chart.suggestAxisBreak()',
  props: {
    experimental: true,
    data: [
      { month: 'Jan', sales: 40 },
      { month: 'Feb', sales: 75 },
      { month: 'Mar', sales: 1000 },
      { month: 'Apr', sales: 60 },
    ],
    valueAxis: { breaks: [{ from: 100, to: 900, gapSize: 16 }] },
    grid: true,
  },
});
