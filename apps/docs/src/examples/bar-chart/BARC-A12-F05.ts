import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F05',
  title: 'Breadcrumb overflow',
  description: 'Long paths collapse the middle.',
  expectedBehavior: 'Drill twice: only the root and the last level remain.',
  code: "  data: regions, drilldown: { enabled: true, maxCrumbs: 2, rootLabel: 'World' },",
  props: {
    data: regions,
    drilldown: { enabled: true, maxCrumbs: 2, rootLabel: 'World' },
  },
});
