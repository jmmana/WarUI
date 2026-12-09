import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F21',
  title: 'Keyboard Shortcuts for Tools',
  description: 'Shortcuts work while focus is inside the chart.',
  expectedBehavior:
    'Focus a bar and press +, -, 0, o or t; press ? for the list.',
  code: '  data: days, toolbar: { shortcuts: true },',
  props: {
    data: days,
    toolbar: { shortcuts: true },
  },
});
