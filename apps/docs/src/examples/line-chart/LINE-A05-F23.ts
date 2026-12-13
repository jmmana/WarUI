import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F23',
  title: 'Marker enter animation',
  description: 'Markers fade or scale in after the line.',
  expectedBehavior: 'Markers scale in once the line is drawn.',
  code: "  markers: { animation: 'scale' },",
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    markers: { size: 8, animation: 'scale' },
    setup: (chart, target) => {},
  },
});
