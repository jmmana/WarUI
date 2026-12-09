import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F13',
  title: 'Range bars',
  description: 'Bars float from a low to a high value.',
  expectedBehavior: 'Each bar spans costs to sales.',
  code: "  series: [{ key: 'sales', lowKey: 'costs', label: 'Range' }],",
  props: { series: [{ key: 'sales', lowKey: 'costs', label: 'Range' }] },
});
