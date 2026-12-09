import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F08',
  title: 'Headless and fixed-size rendering for jsdom',
  description: 'Give width and height where nothing can be measured.',
  expectedBehavior: 'The chart draws at that size even in a hidden container.',
  code: '  width: 360, height: 220,',
  props: {
    width: 360,
    height: 220,
  },
});
