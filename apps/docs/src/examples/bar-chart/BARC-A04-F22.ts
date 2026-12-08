import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F22',
  title: 'Scrolling axis',
  description: 'Bands never get narrower than 60 pixels.',
  expectedBehavior:
    'Only the bands that fit are shown; use the scrollbar or the button to reach day 30.',
  code: "  data: days, categoryAxis: { minBandWidth: 60 }, buttons: [['Show D30', (chart) => chart.scrollCategoryIntoView('D30')]],",
  props: {
    data: days,
    categoryAxis: { minBandWidth: 60 },
    buttons: [['Show D30', (chart) => chart.scrollCategoryIntoView('D30')]],
  },
});
