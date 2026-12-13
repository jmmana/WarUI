import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F18',
  title: 'Animated layout transitions',
  description:
    'setLayout moves the bars from their current place to the new layout.',
  expectedBehavior:
    'Bars interpolate position and size; layout-change fires once at the end.',
  code: "  series: [{ key: 'sales' }, { key: 'costs' }], animation: { duration: 500 }, // chart.setLayout('stacked')",
  props: {
    series: [
      { key: 'sales', label: 'Sales' },
      { key: 'costs', label: 'Costs' },
    ],
    animation: { duration: 500 },
    onEvent: 'war-layout-change',
    buttons: [
      [
        'Grouped',
        (c: { setLayout: (l: string) => void }) => c.setLayout('grouped'),
      ],
      [
        'Stacked',
        (c: { setLayout: (l: string) => void }) => c.setLayout('stacked'),
      ],
      [
        'Percent',
        (c: { setLayout: (l: string) => void }) => c.setLayout('percent'),
      ],
    ],
  },
});
