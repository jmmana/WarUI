import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F21',
  title: 'Missing values per series',
  description: 'One series breaks at a gap, another bridges it.',
  expectedBehavior: 'Cost has a gap; the bridged copy connects across it.',
  code: "  series: [{ yField: 'cost' }, { yField: 'cost', missing: 'connect' }],",
  props: {
    series: [
      { id: 'gap', yField: 'cost', name: 'Gap' },
      {
        id: 'bridge',
        yField: 'cost',
        name: 'Bridge',
        missing: 'connect',
        stroke: { dash: 'dotted' },
      },
    ],
    setup: (chart, target) => {},
  },
});
