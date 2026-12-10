import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F25',
  title: 'Unified theming across shadow DOM, adapters and SSR',
  description: 'themeCss turns tokens into CSS usable everywhere.',
  expectedBehavior: 'The same tokens style shadow DOM and static SVG.',
  code: '  // themeCss("war-bar-chart", tokens)',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
