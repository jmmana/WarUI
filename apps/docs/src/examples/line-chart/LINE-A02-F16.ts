import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F16',
  title: 'Update a series in place',
  description: 'Change options without removing the series.',
  expectedBehavior: 'The width changes and visibility stays.',
  code: "  chart.updateSeries('net', { stroke: { width: 6 } });",
  props: {
    series: [
      { id: 'net', yField: 'net', name: 'Net' },
      { id: 'cost', yField: 'cost', name: 'Cost' },
    ],
    setup: (chart, target) => {
      button(target, 'Thicker net', () =>
        chart.updateSeries('net', { stroke: { width: 6 } }),
      );
      button(target, 'Smooth net', () =>
        chart.updateSeries('net', { curve: 'natural' }),
      );
    },
  },
});
