import {
  barChartExample,
  twoSeries,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F23',
  title: 'Config Serialization and State Restore',
  description: 'Save options and state as JSON and restore them.',
  expectedBehavior:
    'Restoring reproduces the view; functions are listed as skipped.',
  code: "  series: twoSeries, legend: true,\n  setup: (chart, target) => {\n    const log = note(target);\n    let saved = '';\n    button(target, 'Save', () => { const out = chart.toConfig(); saved = out.json; log(`saved ${saved.length} characters, skipped: ${out.skipped.join() || 'none'}`); });\n    button(target, 'Change', () => { chart.setOptions({ orientation: 'horizontal' }); chart.hideSeries('Costs'); });\n    button(target, 'Restore', () => saved && chart.fromConfig(saved));\n  },",
  props: {
    series: twoSeries,
    legend: true,
    setup: (chart, target) => {
      const log = note(target);
      let saved = '';
      button(target, 'Save', () => {
        const out = chart.toConfig();
        saved = out.json;
        log(
          `saved ${saved.length} characters, skipped: ${out.skipped.join() || 'none'}`,
        );
      });
      button(target, 'Change', () => {
        chart.setOptions({ orientation: 'horizontal' });
        chart.hideSeries('Costs');
      });
      button(target, 'Restore', () => saved && chart.fromConfig(saved));
    },
  },
});
