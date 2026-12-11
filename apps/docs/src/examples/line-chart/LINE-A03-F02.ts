import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F02',
  title: 'Line width',
  description: 'Per chart or per series.',
  expectedBehavior: 'The width buttons change the stroke.',
  code: "  series: [{ yField: 'net', stroke: { width: 4 } }],",
  props: {
    series: [{ id: 'net', yField: 'net', name: 'Net', stroke: { width: 2 } }],
    setup: (chart, target) => {
      for (const w of [1, 2, 4, 8])
        button(target, 'Width ' + w, () =>
          chart.updateSeries('net', { stroke: { width: w } }),
        );
    },
  },
});
