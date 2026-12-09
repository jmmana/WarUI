import {
  barChartExample,
  note,
  button,
  exportRepro,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F25',
  title: 'Minimal reproduction export for bug reports',
  description: 'Copy a minimal reproduction for a bug report.',
  expectedBehavior: 'Markdown with the data, settings and environment.',
  code: "  setup: (chart, target) => { const log = note(target); button(target, 'Build report', () => log(exportRepro(chart as unknown as Parameters<typeof exportRepro>[0]))); },",
  props: {
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Build report', () =>
        log(exportRepro(chart as unknown as Parameters<typeof exportRepro>[0])),
      );
    },
  },
});
