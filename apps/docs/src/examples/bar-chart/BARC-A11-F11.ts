import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F11',
  title: 'Zoom limits',
  description: 'The span stays between minSpan and maxSpan.',
  expectedBehavior: 'Zoom in and out: never fewer than 6 or more than 18 bars.',
  code: "  data: days, zoom: { enabled: true, buttons: true, minSpan: 6, maxSpan: 18, visibleCategories: 12 }, onEvent: 'war-viewport-change',",
  props: {
    data: days,
    zoom: {
      enabled: true,
      buttons: true,
      minSpan: 6,
      maxSpan: 18,
      visibleCategories: 12,
    },
    onEvent: 'war-viewport-change',
  },
});
