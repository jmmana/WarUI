import { button, lineChartExample } from '../../lib/line-chart-example.js';
import { input, select } from '../../lib/line-chart-controls.js';

const scores = [
  { month: 'North', net: 62 },
  { month: 'South', net: 81 },
  { month: 'East', net: 47 },
  { month: 'West', net: 73 },
  { month: 'Centre', net: 58 },
];

export default lineChartExample({
  featureId: 'LINE-A06-F06',
  title: 'Category axis: ordering and point placement',
  description:
    'Order the categories and place the points. A list in categoryOrder fixes the order and keeps a slot for a category without data.',
  expectedBehavior:
    'Edge placement puts the first point on the left edge; the explicit list leaves a gap at Islands.',
  code: "  xAxis: { type: 'category', categoryOrder: 'data', placement: 'between' },",
  props: {
    data: scores,
    series: [{ yField: 'net', name: 'Score' }],
    xAxis: { type: 'category' },
    setup: (chart, target) => {
      const set = (next: NonNullable<typeof chart.xAxis>) => {
        chart.xAxis = { ...chart.xAxis, ...next };
      };
      const orders = () => ({
        data: 'data' as const,
        'explicit list': [
          'West',
          'Islands',
          'North',
          'South',
          'East',
          'Centre',
        ],
        'ascending label': 'asc' as const,
        'descending by value': [...(chart.data as typeof scores)]
          .sort((a, b) => b.net - a.net)
          .map((row) => row.month),
      });
      select(target, 'order', Object.keys(orders()), (name) =>
        set({ categoryOrder: orders()[name as 'data'] }),
      );
      select(target, 'placement', ['between', 'edge'], (placement) => {
        const { bandPadding: _, ...rest } = chart.xAxis ?? {};
        chart.xAxis = { ...rest, placement: placement as 'edge' };
      });
      input(
        target,
        'bandPadding',
        { type: 'range', min: '0', max: '2', step: '0.25', value: '0.5' },
        (node) => set({ bandPadding: Number(node.value) }),
      );
      button(target, 'Shuffle data', () => {
        chart.data = [...chart.data.slice(1), chart.data[0]];
      });
    },
  },
});
