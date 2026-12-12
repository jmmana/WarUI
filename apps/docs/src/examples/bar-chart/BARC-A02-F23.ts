import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F23',
  title: 'Stacks bound to multiple value axes',
  description: 'Two stack groups, each on its own value axis.',
  expectedBehavior:
    'Each axis fits only its own stacks; a stack group spanning axes is split and warned about.',
  code: "  layout: 'stacked', series: [{ key: 'web', stack: 'a' }, { key: 'store', stack: 'a' }, { key: 'orders', stack: 'b', valueAxisId: 'o' }, { key: 'returns', stack: 'b', valueAxisId: 'o' }],",
  props: {
    data: [
      { m: 'Jan', web: 30, store: 12, orders: 400, returns: 40 },
      { m: 'Feb', web: 44, store: 34, orders: 520, returns: 55 },
    ],
    categoryKey: 'm',
    layout: 'stacked',
    series: [
      { key: 'web', label: 'Web', stack: 'a' },
      { key: 'store', label: 'Store', stack: 'a' },
      { key: 'orders', label: 'Orders', stack: 'b', valueAxisId: 'o' },
      { key: 'returns', label: 'Returns', stack: 'b', valueAxisId: 'o' },
    ],
    valueAxes: [{ id: 'o', position: 'end' }],
    syncZero: true,
  },
});
