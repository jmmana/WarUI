import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F23',
  title: 'Label animation and reduced motion',
  description:
    'Data labels count up to the new value, and are instant when the user prefers reduced motion.',
  expectedBehavior:
    'Labels roll to the new number; with reduced motion they change at once.',
  code: '  dataLabels: { animation: { countUp: true, duration: 500 } },',
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 61 },
      { month: 'Apr', sales: 93 },
    ],
    dataLabels: { animation: { countUp: true, duration: 500 } },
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
