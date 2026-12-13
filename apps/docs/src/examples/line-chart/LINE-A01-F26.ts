import {
  button,
  lineChartExample,
  note,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F26',
  title: 'Big integers rebased',
  description: 'BigInt values are shifted by their minimum.',
  expectedBehavior: 'The line is smooth although the values exceed 2^53.',
  code: '  dataOptions: { rebase: true },',
  props: {
    data: [
      { month: 'a', net: 1700000000000000000n },
      { month: 'b', net: 1700000000000000007n },
      { month: 'c', net: 1700000000000000003n },
    ],
    series: [{ yField: 'net' }],
    dataOptions: { rebase: true },
    setup: (chart, target) => {
      const out = note(target);
      button(target, 'Show offset', () =>
        out(JSON.stringify(chart.getModel().offsets)),
      );
    },
  },
});
