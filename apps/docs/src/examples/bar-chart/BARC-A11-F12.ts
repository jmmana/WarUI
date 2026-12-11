import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F12',
  title: 'Snap viewport to whole categories',
  description: 'snapMode rounds the window to whole categories.',
  expectedBehavior: 'Zoom: the window always starts and ends on a category.',
  code: "  zoom: { enabled: true, snapMode: 'outward' }",
  props: {
    data: days,
    zoom: {
      enabled: true,
      visibleCategories: 8,
      snap: true,
      snapMode: 'outward',
    },
  },
});
