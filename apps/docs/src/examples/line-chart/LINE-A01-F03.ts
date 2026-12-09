import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F03',
  title: 'Object records with field keys',
  description: 'Name the category and measure fields as strings.',
  expectedBehavior: 'Choosing another measure re-plots the same records.',
  code: "  series: [{ yField: 'net' }],",
  props: {
    series: [{ yField: 'net', name: 'Net sales' }],
    setup: (chart, target) => {
      for (const field of ['net', 'cost'])
        button(target, `Plot ${field}`, () => {
          chart.series = [{ yField: field, name: field }];
        });
      const out = note(target, 'data reference kept');
      button(target, 'Inspect first record', () =>
        out(JSON.stringify(chart.data[0])),
      );
    },
  },
});
