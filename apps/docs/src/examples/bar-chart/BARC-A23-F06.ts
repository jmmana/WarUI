import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F06',
  title: 'Pan Mode Tool',
  description: 'Pan and zoom-area are exclusive tools.',
  expectedBehavior:
    'After zooming, press pan and drag. Pan is disabled while the whole range is visible.',
  code: "  data: days, toolbar: { items: ['zoomIn', 'zoomSelect', 'pan', 'reset'] }, onEvent: 'war-interaction-mode-change',",
  props: {
    data: days,
    toolbar: { items: ['zoomIn', 'zoomSelect', 'pan', 'reset'] },
    onEvent: 'war-interaction-mode-change',
  },
});
