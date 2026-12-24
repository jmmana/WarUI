import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F04',
  title: 'Fill baseline',
  description: 'Zero, the axis minimum, maximum or a number.',
  expectedBehavior: 'Choose where the fill closes.',
  code: "  area: { baseline: 'axisMax' },",
  props: {
    series: [
      { id: 'net', yField: 'net', name: 'Net', area: { baseline: 'zero' } },
    ],
    setup: (chart, target) => {
      for (const b of ['zero', 'axisMin', 'axisMax'] as const)
        button(target, b, () =>
          chart.updateSeries('net', { area: { baseline: b } }),
        );
      button(target, '90000', () =>
        chart.updateSeries('net', { area: { baseline: 90000 } }),
      );
    },
  },
});
