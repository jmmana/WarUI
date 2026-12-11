import {
  button,
  lineChartExample,
  note,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F16',
  title: 'Point keys',
  description: 'Find a record by a stable key.',
  expectedBehavior: 'findByKey returns the record with that key.',
  code: "  dataOptions: { pointKey: 'id' },",
  props: {
    data: [
      { id: 'a1', month: 'Jan', net: 4 },
      { id: 'a2', month: 'Feb', net: 7 },
    ],
    series: [{ yField: 'net' }],
    dataOptions: { pointKey: 'id' },
    setup: (chart, target) => {
      const out = note(target);
      button(target, 'Find a2', () =>
        out(JSON.stringify(chart.findByKey('a2'))),
      );
    },
  },
});
