import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F13',
  title: 'Series per distinct value',
  description: 'Long-format rows become one series per group.',
  expectedBehavior: 'One line per region.',
  code: "  dataOptions: { groupBy: { by: 'region', x: 'month', y: 'sales' } },",
  props: {
    data: [
      { month: 'Jan', region: 'North', sales: 4 },
      { month: 'Jan', region: 'South', sales: 6 },
      { month: 'Feb', region: 'North', sales: 8 },
      { month: 'Feb', region: 'South', sales: 5 },
    ],
    series: [],
    dataOptions: { groupBy: { by: 'region', x: 'month', y: 'sales' } },
    setup: (chart, target) => {},
  },
});
