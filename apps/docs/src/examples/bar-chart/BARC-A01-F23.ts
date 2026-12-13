import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F23',
  title: 'RTL layout and reversed value axis',
  description: 'Right-to-left text direction with a reversed value axis.',
  expectedBehavior:
    'The first category is rightmost; valueAxisReversed flips bar growth independently.',
  code: "  textDirection: 'rtl', valueAxisReversed: true,",
  props: {
    textDirection: 'rtl',
    valueAxisReversed: true,
  },
});
