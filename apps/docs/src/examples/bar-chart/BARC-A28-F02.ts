import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F02',
  title: 'Type-safe field keys',
  description: 'categoryKey and valueKey are checked against the datum fields.',
  expectedBehavior: 'Key mode and accessor mode render identical bars.',
  code: "  series: [{ key: 'q1' }, { key: 'q2' }],",
  props: {
    data: [
      { month: 'Jan', q1: 20, q2: 12 },
      { month: 'Feb', q1: 25, q2: 18 },
    ],
    categoryKey: 'month',
    valueKey: 'q1',
  },
});
