import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F02',
  title: 'Dim other bars',
  description: 'Control how much the others fade.',
  expectedBehavior: 'Hover a bar: the rest almost disappear.',
  code: '  hover: { dimOpacity: 0.2 },',
  props: { hover: { dimOpacity: 0.2 } },
});
