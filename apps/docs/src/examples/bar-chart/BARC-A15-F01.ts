import {
  barChartExample,
  twoSeries,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F01',
  title: 'Default Theme and Design Token Baseline',
  description:
    'The default look comes from `--war-barchart-*` and theme tokens.',
  expectedBehavior:
    'The list shows each token with the value the chart computes.',
  code: "  series: twoSeries, legend: true, grid: true,\n  setup: (chart, target) => {\n    const log = note(target);\n    const read = () => {\n      const style = getComputedStyle(chart);\n      log(['--war-color-primary', '--war-color-surface', '--war-color-on-surface', '--war-color-border'].map((t) => `${t}: ${style.getPropertyValue(t) || '(unset)'}`).join('\\n'));\n    };\n    button(target, 'Read tokens', read);\n  },",
  props: {
    series: twoSeries,
    legend: true,
    grid: true,
    setup: (chart, target) => {
      const log = note(target);
      const read = () => {
        const style = getComputedStyle(chart);
        log(
          [
            '--war-color-primary',
            '--war-color-surface',
            '--war-color-on-surface',
            '--war-color-border',
          ]
            .map((t) => `${t}: ${style.getPropertyValue(t) || '(unset)'}`)
            .join('\n'),
        );
      };
      button(target, 'Read tokens', read);
    },
  },
});
