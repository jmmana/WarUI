import { barChartExample, mixed } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F16',
  title: 'Gridline and Axis Chrome Reduction',
  description: 'Grid and chrome reduce on small charts.',
  expectedBehavior:
    'Below the size the grid and titles leave while the baseline stays.',
  code: "  data: mixed, grid: true, valueAxis: { title: 'EUR' }, resizable: true,\n  responsive: { minPlotSize: { width: 420 }, hidePriority: ['valueTitle', 'grid'], autoTicks: true },",
  props: {
    data: mixed,
    grid: true,
    valueAxis: { title: 'EUR' },
    resizable: true,
    responsive: {
      minPlotSize: { width: 420 },
      hidePriority: ['valueTitle', 'grid'],
      autoTicks: true,
    },
  },
});
