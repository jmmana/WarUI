import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F10',
  title: 'Range navigator',
  description: 'A mini chart of all the data with the window on top.',
  expectedBehavior: 'Drag over the mini chart to move the window.',
  code: '  data: days, zoom: { enabled: true, visibleCategories: 12, navigator: true },',
  props: {
    data: days,
    zoom: { enabled: true, visibleCategories: 12, navigator: true },
  },
});
