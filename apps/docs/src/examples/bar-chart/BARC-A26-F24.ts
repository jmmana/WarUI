import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F24',
  title: 'Bundle size budgets and transparency report',
  description: 'checkBudget compares a feature set with its budget.',
  expectedBehavior: 'The result shows size, budget and overage.',
  code: '  // checkBudget(["hydrate"], 12000)',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
