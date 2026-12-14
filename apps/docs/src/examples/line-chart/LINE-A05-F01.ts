import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F01',
  title: 'Show or hide point markers',
  description: 'Markers are shown for short series only.',
  expectedBehavior: 'Hiding the markers keeps the line geometry.',
  code: '  markers: { visible: true },',
  props: {
    markers: { visible: true },
    setup: (chart, target) => {
      button(target, 'Toggle markers', () => {
        chart.markers = { visible: !(chart.markers?.visible ?? true) };
      });
    },
  },
});
