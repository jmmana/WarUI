import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F19',
  title: 'Pinned tooltip',
  description: 'Click to keep the tooltip open.',
  expectedBehavior:
    'Click a bar, move away: it stays until closed with the cross or Escape.',
  code: '  tooltipOptions: { pinnable: true },',
  props: {
    tooltipOptions: { pinnable: true },
  },
});
