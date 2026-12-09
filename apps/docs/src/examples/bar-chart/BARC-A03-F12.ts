import {
  barChartExample,
  months,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F12',
  title: 'Immutable Updates and Change Detection',
  description: 'Replacing the array redraws; the old one is not touched.',
  expectedBehavior: 'Each click assigns a new array.',
  code: "  setup: (chart, target) => button(target, 'Immutable update', () => (chart.data = months.map((m, i) => (i ? m : { ...m, sales: m.sales + 10 })))),",
  props: {
    setup: (chart, target) =>
      button(
        target,
        'Immutable update',
        () =>
          (chart.data = months.map((m, i) =>
            i ? m : { ...m, sales: m.sales + 10 },
          )),
      ),
  },
});
