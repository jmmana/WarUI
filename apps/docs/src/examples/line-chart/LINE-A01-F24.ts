import { lineChartExample, note } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F24',
  title: 'Schema validation',
  description: 'Declare types, ranges and required fields.',
  expectedBehavior: 'Violations are reported as data issues.',
  code: "  dataOptions: { schema: { net: { type: 'number', max: 100000 } } },",
  props: {
    series: [{ yField: 'net' }],
    dataOptions: {
      schema: { net: { type: 'number', required: true, max: 100000 } },
    },
    setup: (chart, target) => {
      const out = note(target);
      chart.addEventListener('war-data-issue', (e) =>
        out(
          (e as CustomEvent).detail.issues
            .map((i: { message: string }) => i.message)
            .join('; '),
        ),
      );
    },
  },
});
