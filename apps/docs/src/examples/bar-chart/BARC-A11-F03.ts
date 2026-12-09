import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F03',
  title: 'Wheel gating',
  description: 'The page keeps scrolling unless Control is held.',
  expectedBehavior:
    'Scroll: the page moves and a hint is announced. Control + scroll zooms.',
  code: "  data: days, zoom: { enabled: true, buttons: true }, onEvent: 'war-viewport-change',",
  props: {
    data: days,
    zoom: { enabled: true, buttons: true },
    onEvent: 'war-viewport-change',
  },
});
