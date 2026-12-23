import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F21',
  title: 'Zero line',
  description: 'An emphasised line at zero.',
  expectedBehavior: 'Zero and a labelled target stand out from the grid.',
  code: '  yAxis: { includeZero: true, zeroLine: true, grid: { emphasize: [{ value: 100000, label: "Target" }] } },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: {
      includeZero: true,
      zeroLine: true,
      grid: { emphasize: [{ value: 100000, label: 'Target' }] },
    },
  },
});
