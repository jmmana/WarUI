import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F16',
  title: 'Percentage-normalized scale for stacked bars',
  description:
    'In percent mode every stack fills 0%-100%; tooltips add the raw value.',
  expectedBehavior: 'Axis reads 0%-100% and each stack is full length.',
  code: "  layout: 'percent', series: [{ key: 'sales' }, { key: 'costs' }], tooltipOptions: { showRaw: true },",
  props: {
    layout: 'percent',
    series: [
      { key: 'sales', label: 'Sales' },
      { key: 'costs', label: 'Costs' },
    ],
    tooltipOptions: { showRaw: true },
  },
});
