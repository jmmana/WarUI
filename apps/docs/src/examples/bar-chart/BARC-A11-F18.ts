import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F18',
  title: 'Horizontal zoom',
  description: 'Zoom and scroll work along the vertical category axis.',
  expectedBehavior: 'Press the buttons or drag up and down.',
  code: "  data: days, zoom: { enabled: true, buttons: true, visibleCategories: 8 }, orientation: 'horizontal',",
  props: {
    data: days,
    zoom: { enabled: true, buttons: true, visibleCategories: 8 },
    orientation: 'horizontal',
  },
});
