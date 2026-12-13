import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F18',
  title: 'Deferred hydration strategies',
  description:
    'deferHydration runs once on load, idle, visible or interaction.',
  expectedBehavior: 'Hydration waits for the trigger.',
  code: '  // deferHydration(el, "visible", hydrate)',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
