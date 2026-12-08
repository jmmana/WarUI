import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F13',
  title: 'Load errors and retry',
  description: 'A failed load offers Retry.',
  expectedBehavior: 'Click a bar: an error and a Retry button appear.',
  code: "  data: regions, drilldown: { enabled: true, loadChildren: () => Promise.reject(new Error('offline')), hasChildren: () => true }, onEvent: 'war-drill-error',",
  props: {
    data: regions,
    drilldown: {
      enabled: true,
      loadChildren: () => Promise.reject(new Error('offline')),
      hasChildren: () => true,
    },
    onEvent: 'war-drill-error',
  },
});
