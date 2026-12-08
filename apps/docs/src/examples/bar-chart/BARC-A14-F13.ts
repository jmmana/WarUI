import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F13',
  title: 'Per series motion',
  description: 'A series can override the chart.',
  expectedBehavior: 'Replay: costs arrive after sales.',
  code: "  animation: { duration: 600 }, series: [{ key: 'sales' }, { key: 'costs', animation: { delay: 600, easing: 'linear' } }], buttons: [['Replay', (c) => { const rows = c.data as unknown[]; c.data = []; void c.updateComplete.then(() => { c.data = rows; }); }]],",
  props: {
    animation: { duration: 600 },
    series: [
      { key: 'sales' },
      { key: 'costs', animation: { delay: 600, easing: 'linear' } },
    ],
    buttons: [
      [
        'Replay',
        (c) => {
          const rows = c.data as unknown[];
          c.data = [];
          void c.updateComplete.then(() => {
            c.data = rows;
          });
        },
      ],
    ],
  },
});
