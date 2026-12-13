import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F13',
  title: 'Long-format grouping',
  description: 'One series per distinct value of a grouping field.',
  expectedBehavior: 'Rows of {date, region, sales} become one line per region.',
  code: "  dataOptions: { groupBy: { by: 'region', x: 'date', y: 'sales' } },",
  props: {
    data: [
      { date: 'Jan', region: 'North', sales: 4 },
      { date: 'Jan', region: 'South', sales: 6 },
      { date: 'Feb', region: 'North', sales: 7 },
      { date: 'Feb', region: 'South', sales: 5 },
    ],
    series: [],
    dataOptions: { groupBy: { by: 'region', x: 'date', y: 'sales' } },
    setup: (chart, target) => {},
  },
});
