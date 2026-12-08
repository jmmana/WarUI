import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F13',
  title: 'Plural rules',
  description: 'Messages pick the plural form.',
  expectedBehavior: 'Drill in: the announcement uses the right plural.',
  code: "  data: regions, drilldown: { enabled: true }, locale: 'es',",
  props: { data: regions, drilldown: { enabled: true }, locale: 'es' },
});
