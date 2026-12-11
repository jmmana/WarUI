import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F21',
  title: 'Batched updates',
  description: 'Many pushes in a burst cause one render.',
  expectedBehavior: 'Hundreds of pushes land as one update.',
  code: '  chart.pushBatched(rows, 50);',
  props: {
    data: [],
    series: [{ yField: 'net' }],
    dataOptions: { maxPoints: 40 },
    setup: (chart, target) => {
      button(target, 'Push 200', () => {
        for (let i = 0; i < 200; i++)
          chart.pushBatched([{ month: 'p' + i, net: 5 + (i % 9) }], 50);
      });
    },
  },
});
