import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F08',
  title: 'Fixed visible categories',
  description: 'Only a set number of categories is shown at a time.',
  expectedBehavior:
    'Eight bars are visible; PageDown or the buttons below move on.',
  code: "  data: days, zoom: { enabled: true, visibleCategories: 8 }, buttons: [['Next page', (c) => c.panBy(8)], ['Previous page', (c) => c.panBy(-8)]],",
  props: {
    data: days,
    zoom: { enabled: true, visibleCategories: 8 },
    buttons: [
      ['Next page', (c) => c.panBy(8)],
      ['Previous page', (c) => c.panBy(-8)],
    ],
  },
});
