import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F16',
  title: 'Hydration of server-rendered SVG',
  description:
    'hydrateBarChart reuses the existing SVG nodes and fires war-hydrated once.',
  expectedBehavior: 'Node identity is preserved.',
  code: '  // hydrateBarChart(container, options)',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
