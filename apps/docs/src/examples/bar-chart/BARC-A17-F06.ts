import {
  barChartExample,
  twoSeries,
  days,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F06',
  title: 'Jump keys: Home, End, Page Up and Page Down',
  description: 'Home, End, Ctrl+Home, Ctrl+End and Page keys.',
  expectedBehavior:
    'Focus a bar: Page Down skips five bars and clamps at the end.',
  code: '  data: days, series: twoSeries, accessibility: { pageSize: 5 },',
  props: {
    data: days,
    series: twoSeries,
    accessibility: { pageSize: 5 },
  },
});
