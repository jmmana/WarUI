import { barChartExample, mixed } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F15',
  title: 'Signed values',
  description: 'Always show the sign.',
  expectedBehavior: 'Positive values carry a plus.',
  code: "  data: mixed, tooltipOptions: { signDisplay: 'always' },",
  props: { data: mixed, tooltipOptions: { signDisplay: 'always' } },
});
