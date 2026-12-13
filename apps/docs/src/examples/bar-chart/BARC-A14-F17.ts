import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F17',
  title: 'Animated value labels and counters',
  description: 'Value labels count from the old number to the new one.',
  expectedBehavior:
    'Labels roll through the intermediate values; position moves them instead.',
  code: "  dataLabels: { animate: 'count', animation: { duration: 600 } },",
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 61 },
      { month: 'Apr', sales: 93 },
    ],
    dataLabels: { animate: 'count', animation: { duration: 600 } },
    buttons: [
      [
        'Randomize',
        (c: { data: unknown }) =>
          (c.data = ['Jan', 'Feb', 'Mar', 'Apr'].map((month) => ({
            month,
            sales: Math.round(Math.random() * 900),
          }))),
      ],
    ],
  },
});
