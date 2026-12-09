import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A18-F02',
  title: 'Fill parent container',
  description: 'The chart takes the size of a resizable parent.',
  expectedBehavior:
    'Drag the corner of the box: the chart follows the content box.',
  code: "  width: '100%', height: '100%',",
  props: { width: '100%', height: '100%', frame: true },
});
