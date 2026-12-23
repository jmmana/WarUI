import {
  button,
  lineChartExample,
  note,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F14',
  title: 'Signed fill between series',
  description: 'One colour where A is above B, another where below.',
  expectedBehavior: 'Crossing points split the fill exactly.',
  code: "  area: { between: 'b', signed: { above: a, below: b } },",
  props: {
    data: [
      { month: 'Jan', a: 3, b: 5 },
      { month: 'Feb', a: 6, b: 4 },
      { month: 'Mar', a: 7, b: 8 },
      { month: 'Apr', a: 4, b: 2 },
    ],
    series: [
      {
        id: 'a',
        yField: 'a',
        name: 'A',
        area: {
          between: 'b',
          opacity: 0.4,
          signed: {
            above: 'var(--war-color-success)',
            below: 'var(--war-color-danger)',
          },
        },
      },
      { id: 'b', yField: 'b', name: 'B' },
    ],
    setup: (chart, target) => {
      const say = note(target);
      chart.addEventListener('war-crossover', (event) => {
        const { positions } = (
          event as CustomEvent<{ positions: { index: number }[] }>
        ).detail;
        say(
          `${positions.length} crossings at ${positions.map((p) => p.index.toFixed(2)).join(', ')}`,
        );
      });
      button(target, 'Regenerate', () => {
        chart.data = ['Jan', 'Feb', 'Mar', 'Apr'].map((month) => ({
          month,
          a: Math.round(Math.random() * 9),
          b: Math.round(Math.random() * 9),
        }));
      });
    },
  },
});
