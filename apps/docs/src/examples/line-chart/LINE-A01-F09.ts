import { lineChartExample, note } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F09',
  title: 'Data issue reporting',
  description:
    'NaN, Infinity and text that is not a number raise war-data-issue.',
  expectedBehavior: 'The note lists the issue codes found.',
  code: "  chart.addEventListener('war-data-issue', (e) => log(e.detail.issues));",
  props: {
    data: [
      { month: 'Jan', net: 5 },
      { month: 'Feb', net: Number.NaN },
      { month: 'Mar', net: 'abc' },
    ],
    series: [{ yField: 'net' }],
    setup: (chart, target) => {
      const out = note(target, 'issues: waiting');
      chart.addEventListener('war-data-issue', (e) =>
        out(
          'issues: ' +
            (e as CustomEvent).detail.issues
              .map((i: { code: string }) => i.code)
              .join(', '),
        ),
      );
    },
  },
});
