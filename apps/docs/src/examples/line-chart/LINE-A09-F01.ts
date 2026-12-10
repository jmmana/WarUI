import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A09-F01',
  title: 'Show and hide the legend',
  description: 'One entry per series.',
  expectedBehavior: 'Hiding the legend gives its space to the plot.',
  code: '  legend: true,',
  props: {
    legend: true,
    setup: (chart, target) => {
      button(target, 'Toggle legend', () => {
        chart.legend = chart.legend === false ? true : false;
      });
      button(target, 'One series', () => {
        chart.series = [twoMeasures[0]!];
      });
      button(target, 'Two series', () => {
        chart.series = twoMeasures;
      });
    },
  },
});
