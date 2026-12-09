import {
  barChartExample,
  months,
  button,
  twin,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F22',
  title: 'Shared Column Scale for In-Grid Charts',
  description: 'A shared domain makes cells comparable.',
  expectedBehavior: 'With the column scale the small row shrinks.',
  code: "  sparkline: { domain: [0, 100] },\n  setup: (chart, target) => {\n    chart.style.width = 'auto';\n    const small = twin(target, { data: months.map((m) => ({ ...m, sales: m.sales / 8 })), sparkline: { domain: [0, 100] }, label: 'Small row' });\n    small.style.width = 'auto';\n    button(target, 'Row scale', () => (small.sparkline = chart.sparkline = true));\n    button(target, 'Column scale', () => (small.sparkline = chart.sparkline = { domain: [0, 100] }));\n  },",
  props: {
    sparkline: { domain: [0, 100] },
    setup: (chart, target) => {
      chart.style.width = 'auto';
      const small = twin(target, {
        data: months.map((m) => ({ ...m, sales: m.sales / 8 })),
        sparkline: { domain: [0, 100] },
        label: 'Small row',
      });
      small.style.width = 'auto';
      button(
        target,
        'Row scale',
        () => (small.sparkline = chart.sparkline = true),
      );
      button(
        target,
        'Column scale',
        () => (small.sparkline = chart.sparkline = { domain: [0, 100] }),
      );
    },
  },
});
