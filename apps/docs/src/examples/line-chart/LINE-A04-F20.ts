import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F20',
  title: 'Fill range',
  description: 'Restrict the fill to part of the x axis.',
  expectedBehavior: 'Only the last four months are filled.',
  code: '  area: { range: [8, 11] },',
  props: {
    series: [
      { yField: 'net', name: 'Net', area: { range: [8, 11], opacity: 0.4 } },
    ],
    setup: (chart, target) => {},
  },
});
