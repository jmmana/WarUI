import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F06',
  title: 'Pinch and touch pan',
  description:
    'Two fingers zoom, one finger pans, vertical swipes scroll the page.',
  expectedBehavior: 'On a touch screen pinch or swipe the plot.',
  code: "  data: days, zoom: { enabled: true, buttons: true, visibleCategories: 14 }, onEvent: 'war-viewport-change',",
  props: {
    data: days,
    zoom: { enabled: true, buttons: true, visibleCategories: 14 },
    onEvent: 'war-viewport-change',
  },
});
