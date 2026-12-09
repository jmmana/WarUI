import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A08-F04',
  title: 'Shared (all-series) tooltip',
  description:
    'One tooltip lists every visible series at the hovered category.',
  expectedBehavior:
    'Hover or press the arrow keys: one header and one row per series, and a dash for the null.',
  code: "  tooltip: { mode: 'shared' },",
  props: { tooltip: { mode: 'shared' } },
});
