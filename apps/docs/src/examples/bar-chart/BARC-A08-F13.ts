import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F13',
  title: 'Custom legend entries',
  description: 'A function writes the whole entry inside the toggle button.',
  expectedBehavior: 'Each entry says whether its series is on or off.',
  code: "  series: twoSeries, legend: { renderEntry: ({ label, visible }) => `${label}: ${visible ? 'on' : 'off'}` },",
  props: {
    series: twoSeries,
    legend: {
      renderEntry: ({ label, visible }) =>
        `${label}: ${visible ? 'on' : 'off'}`,
    },
  },
});
