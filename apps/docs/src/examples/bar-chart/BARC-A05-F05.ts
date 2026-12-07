import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F05',
  title: 'Tick count hint',
  description: 'Ask for more or fewer ticks.',
  expectedBehavior: 'About three ticks are drawn.',
  code: '  tickCount: 3,\n  grid: true,',
  props: {
    tickCount: 3,
    grid: true,
  },
});
