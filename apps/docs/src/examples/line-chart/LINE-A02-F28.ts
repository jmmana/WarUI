import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F28',
  title: 'Many series',
  description: 'The palette cycles and the legend stays usable.',
  expectedBehavior: 'Sixty series render; the legend lists them all.',
  code: '  series: Array.from({ length: 60 }, ...),',
  props: {
    series: Array.from({ length: 60 }, (_, i) => ({
      id: 's' + i,
      yField: 'net',
      name: 'Series ' + (i + 1),
      stroke: { width: 1 },
      markers: { mode: 'never' as const },
    })),
    setup: (chart, target) => {},
  },
});
