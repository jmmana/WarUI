import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F24',
  title: 'Legend icon with marker',
  description: 'The legend icon repeats the marker.',
  expectedBehavior: 'Legend shows a line with a diamond and a square.',
  code: "  markers: { cycle: ['diamond', 'square'] },",
  props: {
    series: [
      { yField: 'net', name: 'Net' },
      { yField: 'cost', name: 'Cost' },
    ],
    markers: { size: 9, cycle: ['diamond', 'square'] },
    legend: true,
    setup: (chart, target) => {},
  },
});
