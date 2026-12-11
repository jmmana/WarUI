import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F14',
  title: 'Stacked segment animation',
  description: 'Segments of a stack enter one after the other from the base.',
  expectedBehavior:
    'Sequential mode delays each segment by segmentDelay; together grows them at once.',
  code: "  layout: 'stacked', animation: { stack: { mode: 'sequential', segmentDelay: 200 } },",
  props: {
    layout: 'stacked',
    series: [
      { key: 'sales', label: 'Sales' },
      { key: 'costs', label: 'Costs' },
    ],
    animation: { stack: { mode: 'sequential', segmentDelay: 200 } },
  },
});
