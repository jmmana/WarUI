import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F17',
  title: 'Stack total labels',
  description: 'Formatted totals above each stack.',
  expectedBehavior: 'Each stack shows its sum with room above the tallest one.',
  code: "  series: twoSeries, stacked: true, stackLabels: { formatter: (value) => `Total ${value}`, offset: 6, style: { fontWeight: '700' } },",
  props: {
    series: twoSeries,
    stacked: true,
    stackLabels: {
      formatter: (value) => `Total ${value}`,
      offset: 6,
      style: { fontWeight: '700' },
    },
  },
});
