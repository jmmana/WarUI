import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F09',
  title: 'Scrollbar',
  description: 'A scrollbar sized to the visible share.',
  expectedBehavior: 'Drag the thumb or use the arrow keys on it.',
  code: '  data: days, zoom: { enabled: true, visibleCategories: 9, scrollbar: true },',
  props: {
    data: days,
    zoom: { enabled: true, visibleCategories: 9, scrollbar: true },
  },
});
