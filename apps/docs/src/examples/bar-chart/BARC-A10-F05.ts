import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F05',
  title: 'Click event',
  description: 'war-bar-click carries the data.',
  expectedBehavior: 'Click a bar; the line below shows the payload.',
  code: "  onEvent: 'war-bar-click',",
  props: { onEvent: 'war-bar-click' },
});
