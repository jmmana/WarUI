import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F21',
  title: 'Baseline styling',
  description: 'Style the baseline.',
  expectedBehavior: 'A thick dashed baseline at 60.',
  code: "  baseline: 60, baselineLine: { width: 3, dash: '6 4' },",
  props: { baseline: 60, baselineLine: { width: 3, dash: '6 4' } },
});
