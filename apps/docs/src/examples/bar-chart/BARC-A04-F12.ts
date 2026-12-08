import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F12',
  title: 'Label staggering',
  description: 'Labels alternate between two rows.',
  expectedBehavior: 'Odd labels drop to a second row with a connector line.',
  code: "  data: [ { month: 'North America region', sales: 62, area: 'Americas' }, { month: 'Latin America region', sales: 41, area: 'Americas' }, { month: 'Western Europe region', sales: 80, area: 'Europe' }, { month: 'South East Asia region', sales: 55, area: 'Asia' }, ], categoryAxis: { staggerRows: 2, staggerLines: true, maxWidth: 180 },",
  props: {
    data: [
      { month: 'North America region', sales: 62, area: 'Americas' },
      { month: 'Latin America region', sales: 41, area: 'Americas' },
      { month: 'Western Europe region', sales: 80, area: 'Europe' },
      { month: 'South East Asia region', sales: 55, area: 'Asia' },
    ],
    categoryAxis: { staggerRows: 2, staggerLines: true, maxWidth: 180 },
  },
});
