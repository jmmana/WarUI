import {
  barChartExample,
  twoSeries,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F02',
  title: 'Controlled Hidden Series',
  description: 'The parent owns the hidden series.',
  expectedBehavior:
    'Legend clicks only propose; with "Ignore changes" the chart does not move.',
  code: "  series: twoSeries, legend: { controlled: true },\n  setup: (chart, target) => {\n    let ignore = false;\n    const log = note(target);\n    button(target, 'Ignore changes', () => log(`ignore: ${(ignore = !ignore)}`));\n    chart.addEventListener('war-legend-click', (event) => {\n      const { hidden } = (event as CustomEvent).detail;\n      log(`proposed ${JSON.stringify(hidden)}`);\n      if (!ignore) chart.hiddenSeries = hidden;\n    });\n  },",
  props: {
    series: twoSeries,
    legend: { controlled: true },
    setup: (chart, target) => {
      let ignore = false;
      const log = note(target);
      button(target, 'Ignore changes', () =>
        log(`ignore: ${(ignore = !ignore)}`),
      );
      chart.addEventListener('war-legend-click', (event) => {
        const { hidden } = (event as CustomEvent).detail;
        log(`proposed ${JSON.stringify(hidden)}`);
        if (!ignore) chart.hiddenSeries = hidden;
      });
    },
  },
});
