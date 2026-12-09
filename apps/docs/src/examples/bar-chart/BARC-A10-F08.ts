import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F08',
  title: 'Hover events',
  description: 'Enter and leave events.',
  expectedBehavior: 'Move over bars to see the payload.',
  code: "  onEvent: 'war-bar-hover-start',",
  props: { onEvent: 'war-bar-hover-start' },
});
