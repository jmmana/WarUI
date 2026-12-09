import {
  barChartExample,
  note,
  button,
  twin,
  serializeBarChart,
  whenRendered,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F05',
  title: 'Deterministic rendering mode',
  description: 'Fixed size, no animation and a seed give identical output.',
  expectedBehavior: 'Two charts serialize to the same text.',
  code: "  width: 480, noAnimation: true, idSeed: 'a',\n  setup: (chart, target) => {\n    const other = twin(target, { width: 480, noAnimation: true, idSeed: 'b' });\n    other.style.width = chart.style.width = 'auto';\n    const log = note(target);\n    button(target, 'Compare', async () => { await whenRendered(other); log(`identical: ${serializeBarChart(chart) === serializeBarChart(other)}`); });\n  },",
  props: {
    width: 480,
    noAnimation: true,
    idSeed: 'a',
    setup: (chart, target) => {
      const other = twin(target, {
        width: 480,
        noAnimation: true,
        idSeed: 'b',
      });
      other.style.width = chart.style.width = 'auto';
      const log = note(target);
      button(target, 'Compare', async () => {
        await whenRendered(other);
        log(
          `identical: ${serializeBarChart(chart) === serializeBarChart(other)}`,
        );
      });
    },
  },
});
