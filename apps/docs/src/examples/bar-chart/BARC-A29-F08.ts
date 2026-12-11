import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F08',
  title: 'Trusted Types compatibility',
  description:
    'Tooltip markup goes through a Trusted Types policy named warui-chart by default.',
  expectedBehavior:
    'A policy failure falls back to text tooltips instead of crashing.',
  code: '  // WarBarChart.trustedHtml(markup, { policyName })',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
