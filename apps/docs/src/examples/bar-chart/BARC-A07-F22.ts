import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F22',
  title: 'Keep labels in the plot',
  description: 'Labels of bars cut by the axis stay inside.',
  expectedBehavior:
    'With the axis capped at 70, the labels of February and April remain visible.',
  code: '  valueAxis: { max: 70 }, dataLabels: { keepInPlot: true, clip: true },',
  props: {
    valueAxis: { max: 70 },
    dataLabels: { keepInPlot: true, clip: true },
  },
});
