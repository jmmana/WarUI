import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F06',
  title: 'Double-click event',
  description: 'war-bar-dblclick.',
  expectedBehavior: 'Double-click a bar to see the event.',
  code: "  onEvent: 'war-bar-dblclick',",
  props: { onEvent: 'war-bar-dblclick' },
});
