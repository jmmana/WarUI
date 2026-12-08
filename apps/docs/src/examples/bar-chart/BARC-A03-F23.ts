import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F23',
  title: 'Percent of total',
  description: 'Show shares of the grand total.',
  expectedBehavior: 'Labels are percentages that add to 100%.',
  code: "  normalizeTo: 'percentOfTotal', showValues: true,",
  props: { normalizeTo: 'percentOfTotal', showValues: true },
});
