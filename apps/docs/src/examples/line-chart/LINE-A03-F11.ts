import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F11',
  title: 'Dash presets',
  description: 'solid, dashed, dotted, dashDot or numbers.',
  expectedBehavior: 'Pick a dash preset.',
  code: "  series: [{ yField: 'net', stroke: { dash: 'dashDot' } }],",
  props: {
    series: [{ id: 'net', yField: 'net', name: 'Net' }],
    setup: (chart, target) => {
      for (const d of ['solid', 'dashed', 'dotted', 'dashDot'] as const)
        button(target, d, () =>
          chart.updateSeries('net', { stroke: { dash: d } }),
        );
      button(target, 'custom 12 3', () =>
        chart.updateSeries('net', { stroke: { dash: [12, 3] } }),
      );
    },
  },
});
