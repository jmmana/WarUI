import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F24',
  title: 'Per series formatting',
  description: 'Unit, precision or a formatter in the tooltip.',
  expectedBehavior: 'The tooltip shows k for net and a plain number for cost.',
  code: "  series: [{ yField: 'net', format: (v) => (v / 1000).toFixed(1) + ' k' }],",
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        format: (v: number) => (v / 1000).toFixed(1) + ' k',
      },
      { yField: 'cost', name: 'Cost', unit: 'USD', precision: 0 },
    ],
    setup: (chart, target) => {},
  },
});
