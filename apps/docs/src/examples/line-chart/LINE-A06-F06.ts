import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F06',
  title: 'Category axis: ordering and point placement',
  description: 'Order the categories and place the points.',
  expectedBehavior: 'Edge placement puts the first point on the left edge.',
  code: "  xAxis: { categoryOrder: 'data', placement: 'between' },",
  props: {
    xAxis: { placement: 'between' },
    setup: (chart, target) => {
      button(target, 'between', () => {
        chart.xAxis = { ...chart.xAxis, placement: 'between' };
      });
      button(target, 'edge', () => {
        chart.xAxis = { ...chart.xAxis, placement: 'edge' };
      });
      button(target, 'asc', () => {
        chart.xAxis = { ...chart.xAxis, categoryOrder: 'asc' };
      });
      button(target, 'desc', () => {
        chart.xAxis = { ...chart.xAxis, categoryOrder: 'desc' };
      });
      button(target, 'data', () => {
        chart.xAxis = { ...chart.xAxis, categoryOrder: 'data' };
      });
    },
  },
});
