import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F27',
  title: 'Labels on large data',
  description: 'Only the largest labels are drawn.',
  expectedBehavior: 'Of 200 bars only the 8 tallest carry a label.',
  code: "  data: many(200), dataLabels: { maxLabels: 8, collision: 'hide' }, categoryAxis: { interval: 24 }, buttons: [['Count labels', (chart) => { chart.label = `${chart.getLabelLayout().filter((l) => l.visible).length} labels visible`; }]],",
  props: {
    data: many(200),
    dataLabels: { maxLabels: 8, collision: 'hide' },
    categoryAxis: { interval: 24 },
    buttons: [
      [
        'Count labels',
        (chart) => {
          chart.label = `${chart.getLabelLayout().filter((l) => l.visible).length} labels visible`;
        },
      ],
    ],
  },
});
