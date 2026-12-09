import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F03',
  title: 'Live value while dragging',
  description: 'Live value while dragging.',
  expectedBehavior: 'A label follows the pointer with the pending value.',
  code: '  editing: { enabled: true, dragTooltip: true, dragTooltipFormatter: (c) => `${c.category}: ${c.value} (was ${c.previous})`, step: 1 },',
  props: {
    editing: {
      enabled: true,
      dragTooltip: true,
      dragTooltipFormatter: (c) =>
        `${c.category}: ${c.value} (was ${c.previous})`,
      step: 1,
    },
  },
});
