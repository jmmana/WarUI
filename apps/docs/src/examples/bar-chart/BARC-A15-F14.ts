import {
  barChartExample,
  twoSeries,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F14',
  title: 'Pattern Fills',
  description: '`autoPatterns` gives every series its own pattern.',
  expectedBehavior: 'The series remain distinguishable in grayscale.',
  code: "  series: twoSeries, legend: true, appearance: { autoPatterns: true },\n  setup: (chart, target) => button(target, 'Grayscale preview', () => (chart.style.filter = chart.style.filter ? '' : 'grayscale(1)')),",
  props: {
    series: twoSeries,
    legend: true,
    appearance: { autoPatterns: true },
    setup: (chart, target) =>
      button(
        target,
        'Grayscale preview',
        () => (chart.style.filter = chart.style.filter ? '' : 'grayscale(1)'),
      ),
  },
});
