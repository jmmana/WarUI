import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F12',
  title: 'TypeScript types and generic data typing',
  description: 'Options and instances are fully typed.',
  expectedBehavior: 'Wrong keys fail to compile.',
  code: '  // const chart: BarChartInstance = createBarChart(el, options)',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
