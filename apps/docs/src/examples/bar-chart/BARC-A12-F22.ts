import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F22',
  title: 'Parent context',
  description: 'Show the parent total above the children.',
  expectedBehavior: 'Drill into America.',
  code: '  data: regions, drilldown: { enabled: true, showParent: (datum, name) => `${name} total: ${(datum as { sales: number }).sales}` },',
  props: {
    data: regions,
    drilldown: {
      enabled: true,
      showParent: (datum, name) =>
        `${name} total: ${(datum as { sales: number }).sales}`,
    },
  },
});
