import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F04',
  title: 'Multiple series from a shared dataset',
  description: 'Two series read different fields of one array.',
  expectedBehavior: 'Adding or removing a series does not re-parse the data.',
  code: '  // both series read the shared data',
  props: {
    setup: (chart, target) => {
      const out = note(target);
      const show = () => out(`parses: ${chart.parseCount}`);
      chart.updateComplete.then(show);
      button(target, 'Net only', async () => {
        chart.series = [twoMeasures[0]!];
        await chart.updateComplete;
        show();
      });
      button(target, 'Both', async () => {
        chart.series = twoMeasures;
        await chart.updateComplete;
        show();
      });
      button(target, 'Give cost its own data', async () => {
        chart.series = [
          twoMeasures[0]!,
          {
            yField: 'cost',
            name: 'Own',
            data: monthly.map((r) => ({ month: r.month, cost: 50000 })),
          },
        ];
        await chart.updateComplete;
        show();
      });
    },
  },
});
