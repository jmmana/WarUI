import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F27',
  title: 'Custom adapter authoring contract',
  description: 'validateAdapter lists what an adapter is missing.',
  expectedBehavior: 'A complete adapter returns an empty list.',
  code: '  // validateAdapter(adapter)',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
