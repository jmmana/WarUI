import {
  barChartExample,
  twoSeries,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F14',
  title: 'Contrast-checked default palette',
  description: '`contrastCheck` measures series colors against the background.',
  expectedBehavior:
    'A pale color fails and raises `war-contrast-warning`; the defaults pass.',
  code: "  series: twoSeries, accessibility: { contrastCheck: true },\n  setup: (chart, target) => {\n    const log = note(target, 'Default palette: no warnings');\n    chart.addEventListener('war-contrast-warning', (event) => log(`Fail: ${JSON.stringify((event as CustomEvent).detail.failing)}`));\n    button(target, 'Use a pale color', () => (chart.series = [{ key: 'sales', color: '#fde68a' }]));\n  },",
  props: {
    series: twoSeries,
    accessibility: { contrastCheck: true },
    setup: (chart, target) => {
      const log = note(target, 'Default palette: no warnings');
      chart.addEventListener('war-contrast-warning', (event) =>
        log(`Fail: ${JSON.stringify((event as CustomEvent).detail.failing)}`),
      );
      button(
        target,
        'Use a pale color',
        () => (chart.series = [{ key: 'sales', color: '#fde68a' }]),
      );
    },
  },
});
