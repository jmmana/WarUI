import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F01',
  title: 'Framework-agnostic core mount',
  description:
    'createBarChart mounts into a div and returns update, destroy, on and off.',
  expectedBehavior:
    'update() keeps the same root SVG; destroy() empties the container.',
  code: '  // createBarChart(el, { data, categoryKey: "m", series })',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
