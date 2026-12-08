import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F17',
  title: 'Zero value policy',
  description: 'Mark zeros instead of leaving a gap.',
  expectedBehavior: 'Feb shows a 0 label.',
  code: "  data: [{ month: 'Jan', sales: 40 }, { month: 'Feb', sales: 0 }], zeroValueDisplay: 'label',",
  props: {
    data: [
      { month: 'Jan', sales: 40 },
      { month: 'Feb', sales: 0 },
    ],
    zeroValueDisplay: 'label',
  },
});
