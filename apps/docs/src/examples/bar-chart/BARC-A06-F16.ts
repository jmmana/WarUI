import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F16',
  title: 'Data-anchored text',
  description: 'Data-anchored text.',
  expectedBehavior: 'The note follows the Feb bar when data changes.',
  code: "  annotations: [{ id: 'launch', type: 'text', text: 'Launch', anchor: { category: 'Feb' } }], buttons: [['Lower Feb', (c) => { c.data = c.data.map((d) => d.month === 'Feb' ? { ...d, sales: 30 } : d); }]],",
  props: {
    annotations: [
      {
        id: 'launch',
        type: 'text',
        text: 'Launch',
        anchor: { category: 'Feb' },
      },
    ],
    buttons: [
      [
        'Lower Feb',
        (c) => {
          c.data = c.data.map((d) =>
            d.month === 'Feb' ? { ...d, sales: 30 } : d,
          );
        },
      ],
    ],
  },
});
