import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F02',
  title: 'Wheel zoom at the cursor',
  description: 'The category under the pointer stays in place.',
  expectedBehavior: 'Scroll over the plot to zoom around the cursor.',
  code: "  data: days, zoom: { enabled: true, buttons: true, wheelModifier: 'none', anchor: 'cursor' }, onEvent: 'war-viewport-change',",
  props: {
    data: days,
    zoom: {
      enabled: true,
      buttons: true,
      wheelModifier: 'none',
      anchor: 'cursor',
    },
    onEvent: 'war-viewport-change',
  },
});
