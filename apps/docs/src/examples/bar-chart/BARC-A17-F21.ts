import { barChartExample, months } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F21',
  title: 'Reflow, zoom and text spacing resilience',
  description: 'Narrow layouts flip to horizontal and wrap labels.',
  expectedBehavior:
    'Narrow the dashed box: the chart reflows without horizontal scrolling.',
  code: "  resizable: true, breakpoints: [{ maxWidth: 420, orientation: 'horizontal' }], categoryAxis: { wrap: true, maxLines: 2 }, tableToggle: true,\n  data: months.map((m) => ({ ...m, month: `${m.month} quarterly revenue` })),",
  props: {
    resizable: true,
    breakpoints: [{ maxWidth: 420, orientation: 'horizontal' }],
    categoryAxis: { wrap: true, maxLines: 2 },
    tableToggle: true,
    data: months.map((m) => ({ ...m, month: `${m.month} quarterly revenue` })),
  },
});
