import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F17',
  title: 'Hydration mismatch detection and recovery',
  description:
    'onHydrationMismatch reports path and reason; patch changes only differing nodes.',
  expectedBehavior: 'Rerender replaces the SVG instead.',
  code: '  // createBarChart(el, { hydrate: true, recovery: "patch", onHydrationMismatch })',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
