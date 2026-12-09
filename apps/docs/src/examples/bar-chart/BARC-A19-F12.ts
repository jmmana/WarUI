import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F12',
  title: 'Mobile Tooltip and Interaction Adaptation',
  description:
    'On narrow charts the tooltip sits under the plot, pinned by a tap.',
  expectedBehavior:
    'Tap a bar: its details appear below, never under the finger.',
  code: "  tooltipOptions: { trigger: 'click' }, responsive: { tooltipSheetBelow: 2000, density: 'touch' },",
  props: {
    tooltipOptions: { trigger: 'click' },
    responsive: { tooltipSheetBelow: 2000, density: 'touch' },
  },
});
