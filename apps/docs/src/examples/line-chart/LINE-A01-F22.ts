import {
  button,
  lineChartExample,
  note,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F22',
  title: 'Source datum on points',
  description: 'getPoint returns the original record and index.',
  expectedBehavior: 'The note shows the extra field of the original record.',
  code: "  chart.getPoint('net', 1)?.datum",
  props: {
    data: [
      { month: 'Jan', net: 4, note: 'launch' },
      { month: 'Feb', net: 7, note: 'sale' },
    ],
    series: [{ yField: 'net' }],
    setup: (chart, target) => {
      const out = note(target);
      button(target, 'Inspect Feb', () =>
        out(JSON.stringify(chart.getPoint('net', 1))),
      );
    },
  },
});
