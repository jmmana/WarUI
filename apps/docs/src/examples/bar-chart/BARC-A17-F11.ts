import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F11',
  title: 'Keyboard-accessible, dismissible tooltip',
  description: 'The tooltip opens on focus and Escape dismisses it.',
  expectedBehavior:
    'Escape hides the tooltip while focus stays on the bar; the pointer can move onto it.',
  code: "  onEvent: 'war-tooltip-show',",
  props: {
    onEvent: 'war-tooltip-show',
  },
});
