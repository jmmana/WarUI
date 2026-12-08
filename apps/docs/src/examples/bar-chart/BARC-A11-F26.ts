import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F26',
  title: 'Follow new data',
  description: 'The window follows the newest categories.',
  expectedBehavior: 'Append a point: the view slides to keep it visible.',
  code: "  data: days, zoom: { enabled: true, visibleCategories: 10, follow: true }, buttons: [['Append a day', (c) => { const rows = c.data as { month: string; sales: number }[]; c.data = [...rows, { month: `D${rows.length + 1}`, sales: 90 }]; }]],",
  props: {
    data: days,
    zoom: { enabled: true, visibleCategories: 10, follow: true },
    buttons: [
      [
        'Append a day',
        (c) => {
          const rows = c.data as { month: string; sales: number }[];
          c.data = [...rows, { month: `D${rows.length + 1}`, sales: 90 }];
        },
      ],
    ],
  },
});
