import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F18',
  title: 'Sort transform',
  description: 'Rank categories by value.',
  expectedBehavior: 'Bars descend from left to right.',
  code: "  sort: { by: 'value', direction: 'desc' },",
  props: { sort: { by: 'value', direction: 'desc' } },
});
