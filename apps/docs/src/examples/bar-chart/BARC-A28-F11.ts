import {
  barChartExample,
  note,
  button,
  whenRendered,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F11',
  title: 'Accessibility test specification',
  description: 'The accessibility checks a test can assert.',
  expectedBehavior: 'Removing the label fails the name check.',
  code: "  accessibility: {}, showDataTable: true,\n  setup: (chart, target) => {\n    const log = note(target);\n    const run = async () => { await whenRendered(chart); log(chart.audit().map((r) => `${r.criterion} ${r.status}`).join('\\n')); };\n    button(target, 'Run', run);\n    button(target, 'Remove label', () => { chart.label = ''; void run(); });\n  },",
  props: {
    accessibility: {},
    showDataTable: true,
    setup: (chart, target) => {
      const log = note(target);
      const run = async () => {
        await whenRendered(chart);
        log(
          chart
            .audit()
            .map((r) => `${r.criterion} ${r.status}`)
            .join('\n'),
        );
      };
      button(target, 'Run', run);
      button(target, 'Remove label', () => {
        chart.label = '';
        void run();
      });
    },
  },
});
