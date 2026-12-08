import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F15',
  title: 'Tick marks and band lines',
  description: 'Tick marks at the band edges with lines across the plot.',
  expectedBehavior:
    'Five marks separate the four months and faint lines cross the plot.',
  code: "  categoryAxis: { ticks: 'between', tickSize: 6, gridLines: true, line: true },",
  props: {
    categoryAxis: {
      ticks: 'between',
      tickSize: 6,
      gridLines: true,
      line: true,
    },
  },
});
