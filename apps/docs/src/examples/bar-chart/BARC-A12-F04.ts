import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F04',
  title: 'Breadcrumb',
  description: 'The path from the root is clickable.',
  expectedBehavior: 'Click Europe, Spain, then All.',
  code: "  data: regions, drilldown: { enabled: true, rootLabel: 'World' },",
  props: { data: regions, drilldown: { enabled: true, rootLabel: 'World' } },
});
