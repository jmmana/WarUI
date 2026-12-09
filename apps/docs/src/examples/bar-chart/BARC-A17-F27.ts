import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F27',
  title: 'WCAG 2.2 AA conformance checklist and test harness',
  description: '`audit()` checks what can be checked on the page.',
  expectedBehavior:
    'Removing the table or label turns a criterion to fail; the rest are marked manual.',
  code: "  accessibility: {}, tableToggle: true,\n  setup: (chart, target) => {\n    const log = note(target);\n    const run = () => log(chart.audit().map((r) => `${r.criterion} ${r.title}: ${r.status} ${r.detail}`).join('\\n'));\n    button(target, 'Audit', run);\n    button(target, 'Break it', async () => { chart.tableToggle = false; chart.label = ''; await chart.updateComplete; run(); });\n  },",
  props: {
    accessibility: {},
    tableToggle: true,
    setup: (chart, target) => {
      const log = note(target);
      const run = () =>
        log(
          chart
            .audit()
            .map((r) => `${r.criterion} ${r.title}: ${r.status} ${r.detail}`)
            .join('\n'),
        );
      button(target, 'Audit', run);
      button(target, 'Break it', async () => {
        chart.tableToggle = false;
        chart.label = '';
        await chart.updateComplete;
        run();
      });
    },
  },
});
