import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F17',
  title: 'Axis rescaling',
  description: 'Axis rescaling.',
  expectedBehavior: 'The axis only grows, so bars do not jump.',
  code: "  liveOptions: { domain: { mode: 'grow', headroom: 0.1, shrinkDelayMs: 2000 } }, buttons: [['Spike', (c) => c.updateValues([{ month: 'Jan', sales: 200 }])], ['Calm', (c) => c.updateValues([{ month: 'Jan', sales: 20 }])]],",
  props: {
    liveOptions: {
      domain: { mode: 'grow', headroom: 0.1, shrinkDelayMs: 2000 },
    },
    buttons: [
      ['Spike', (c) => c.updateValues([{ month: 'Jan', sales: 200 }])],
      ['Calm', (c) => c.updateValues([{ month: 'Jan', sales: 20 }])],
    ],
  },
});
