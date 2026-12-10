import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F23',
  title: 'Tree-shakable modular features',
  description: 'featureModules lists feature sizes and dependencies.',
  expectedBehavior: 'Importing fewer features gives a smaller bundle.',
  code: '  // bundleSize(["core", "ssr"])',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
