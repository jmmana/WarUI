import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F04',
  title: 'Zoom In and Zoom Out Buttons',
  description: 'Zoom buttons with a step factor and span limits.',
  expectedBehavior:
    'Each press narrows or widens the window; the buttons disable at the limits and the change is logged.',
  code: "  data: days, toolbar: { zoom: { step: 0.6 } }, zoom: { enabled: true, minSpan: 4 },\n  onEvent: 'war-viewport-change',",
  props: {
    data: days,
    toolbar: { zoom: { step: 0.6 } },
    zoom: { enabled: true, minSpan: 4 },
    onEvent: 'war-viewport-change',
  },
});
