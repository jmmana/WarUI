import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F25',
  title: 'Fullscreen Toggle Tool',
  description: 'The fullscreen tool, with an overlay fallback.',
  expectedBehavior:
    'The chart fills the screen; Escape or the tool returns it.',
  code: "  data: days, toolbar: { items: ['zoomIn', 'reset', 'fullscreen'] }, onEvent: 'war-fullscreen-change',",
  props: {
    data: days,
    toolbar: { items: ['zoomIn', 'reset', 'fullscreen'] },
    onEvent: 'war-fullscreen-change',
  },
});
