import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F03',
  title: 'Resize Debouncing and Transition Policy',
  description: 'Immediate, per-frame, debounced or throttled resizing.',
  expectedBehavior:
    'Drag the box: `war-resize-end` fires once the strategy lets the layout run.',
  code: "  resizable: true, responsive: { resizeStrategy: 'debounce', resizeDelay: 300 }, onEvent: 'war-resize-end',",
  props: {
    resizable: true,
    responsive: { resizeStrategy: 'debounce', resizeDelay: 300 },
    onEvent: 'war-resize-end',
  },
});
