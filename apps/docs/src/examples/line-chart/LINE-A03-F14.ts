import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F14',
  title: 'Line joins',
  description: 'miter, round or bevel with a miter limit.',
  expectedBehavior: 'Corner shape changes.',
  code: "  stroke: { join: 'bevel', miterLimit: 2 },",
  props: {
    series: [{ id: 'net', yField: 'net', name: 'Net', stroke: { width: 12 } }],
    setup: (chart, target) => {
      for (const j of ['miter', 'round', 'bevel'] as const)
        button(target, j, () =>
          chart.updateSeries('net', { stroke: { width: 12, join: j } }),
        );
    },
  },
});
