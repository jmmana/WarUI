import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F18',
  title: 'Secondary axis',
  description: 'A second scale with its own format.',
  expectedBehavior: 'Each axis takes the colour of its series.',
  code: `  y2Axis: { colorLink: true, title: 'Cost', labels: { prefix: '$' } }`,
  props: {
    series: [
      { yField: 'net', name: 'Net' },
      { yField: 'cost', name: 'Cost', axis: 'y2' },
    ],
    yAxis: { colorLink: true, title: 'Net' },
    y2Axis: { colorLink: true, title: 'Cost', labels: { prefix: '$' } },
  },
});
