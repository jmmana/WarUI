import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F03',
  title: 'Minor grid lines',
  description: 'Minor grid lines.',
  expectedBehavior: 'Four faint lines split every major interval.',
  code: "  gridLines: { value: { major: { visible: true }, minor: { visible: true, count: 5, dash: 'dotted' } } },",
  props: {
    gridLines: {
      value: {
        major: { visible: true },
        minor: { visible: true, count: 5, dash: 'dotted' },
      },
    },
  },
});
