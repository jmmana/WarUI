import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F10',
  title: 'Label wrapping',
  description: 'Long labels break into lines.',
  expectedBehavior:
    'Each region name uses up to three lines and never overlaps its neighbour.',
  code: "  data: [ { month: 'North America region', sales: 62, area: 'Americas' }, { month: 'Latin America region', sales: 41, area: 'Americas' }, { month: 'Western Europe region', sales: 80, area: 'Europe' }, { month: 'South East Asia region', sales: 55, area: 'Asia' }, ], categoryAxis: { wrap: true, maxLines: 3 },",
  props: {
    data: [
      { month: 'North America region', sales: 62, area: 'Americas' },
      { month: 'Latin America region', sales: 41, area: 'Americas' },
      { month: 'Western Europe region', sales: 80, area: 'Europe' },
      { month: 'South East Asia region', sales: 55, area: 'Asia' },
    ],
    categoryAxis: { wrap: true, maxLines: 3 },
  },
});
