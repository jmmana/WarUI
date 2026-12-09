import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F14',
  title: 'Batched updates',
  description: 'Batched updates.',
  expectedBehavior: 'Three changes, one render per frame.',
  code: "  performance: { renderScheduling: 'raf' }, buttons: [['Change three things', (c) => c.batchUpdates(() => { c.grid = !c.grid; c.showValues = !c.showValues; c.height = c.height === 300 ? 220 : 300; })], ['Flush', (c) => c.flush()]],",
  props: {
    performance: { renderScheduling: 'raf' },
    buttons: [
      [
        'Change three things',
        (c) =>
          c.batchUpdates(() => {
            c.grid = !c.grid;
            c.showValues = !c.showValues;
            c.height = c.height === 300 ? 220 : 300;
          }),
      ],
      ['Flush', (c) => c.flush()],
    ],
  },
});
