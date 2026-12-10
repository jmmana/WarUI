import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F15',
  title: 'Major gridlines',
  description: 'Horizontal dashed gridlines on the ticks.',
  expectedBehavior: 'Gridlines sit on the ticks, 1px crisp, and can be themed.',
  code: "  yAxis: { grid: { visible: true, dash: '4 4' } },",
  props: {
    yAxis: { grid: { visible: true, dash: '4 4' } },
    setup: (chart, target) => {
      button(target, 'Toggle X grid', () => {
        const v = !chart.xAxis?.grid?.visible;
        chart.xAxis = { ...chart.xAxis, grid: { visible: v } };
      });
      button(target, 'Solid', () => {
        chart.yAxis = { grid: { visible: true, dash: 'none' } };
      });
      button(target, 'Dashed', () => {
        chart.yAxis = { grid: { visible: true, dash: '4 4' } };
      });
      button(target, 'Above series', () => {
        chart.yAxis = { grid: { visible: true, layer: 'above' } };
      });
    },
  },
});
