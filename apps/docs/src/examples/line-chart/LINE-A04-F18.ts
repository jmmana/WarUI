import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F18',
  title: 'Legend swatches',
  description: 'Swatches belong to the series that owns the fill.',
  expectedBehavior: 'The legend lists each filled series.',
  code: '  area: true,',
  props: {
    series: [
      { yField: 'net', name: 'Net', area: true },
      { yField: 'cost', name: 'Cost', area: { pattern: 'hatch' } },
    ],
    setup: (chart, target) => {},
  },
});
