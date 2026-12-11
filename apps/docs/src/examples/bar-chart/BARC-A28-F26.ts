import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F26',
  title: 'Codemods for version migrations',
  description:
    'runAll rewrites deprecated option names and flags spread props.',
  expectedBehavior:
    'Transforms are idempotent; unsafe patterns get a TODO and a flagged entry.',
  code: '  // runAll(before).code',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
    cornerRadius: 4,
  },
});
