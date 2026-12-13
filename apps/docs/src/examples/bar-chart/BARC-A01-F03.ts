import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F03',
  title: 'Runtime orientation switch with transition',
  description:
    'setOption re-lays out the chart in place and fires orientation-change once.',
  expectedBehavior:
    'Toggling the orientation keeps the selection; with reduced motion or a duration of 0 the switch is instant.',
  code: "  selectedKeys: ['Feb'], animation: { duration: 400 }, // chart.setOption('orientation', 'horizontal')",
  props: {
    selectionMode: 'single',
    selectedKeys: ['Feb'],
    animation: { duration: 400 },
    onEvent: 'war-orientation-change',
    buttons: [
      [
        'Toggle orientation',
        (chart: {
          orientation?: string;
          setOption: (n: string, v: unknown) => void;
        }) =>
          chart.setOption(
            'orientation',
            chart.orientation === 'horizontal' ? 'vertical' : 'horizontal',
          ),
      ],
    ],
  },
});
