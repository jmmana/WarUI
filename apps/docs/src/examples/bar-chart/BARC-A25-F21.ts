import {
  barChartExample,
  twoSeries,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F21',
  title: 'Batched State Transactions',
  description: 'Changes made together arrive as one composite event.',
  expectedBehavior: 'The preset gives one event with several children.',
  code: "  series: twoSeries, legend: true, selectionMode: 'multiple', stateOptions: {},\n  setup: (chart, target) => {\n    const log = note(target);\n    let count = 0;\n    chart.addEventListener('war-state-change', (event) => log(`event ${++count}: ${(event as CustomEvent).detail.events.length} children`));\n    button(target, 'Apply preset at once', () => chart.updateState({ hidden: ['Costs'], orientation: 'horizontal', table: true }));\n    button(target, 'Apply step by step', async () => {\n      await chart.updateState({ hidden: [] });\n      await chart.updateState({ orientation: 'vertical' });\n      await chart.updateState({ table: false });\n    });\n  },",
  props: {
    series: twoSeries,
    legend: true,
    selectionMode: 'multiple',
    stateOptions: {},
    setup: (chart, target) => {
      const log = note(target);
      let count = 0;
      chart.addEventListener('war-state-change', (event) =>
        log(
          `event ${++count}: ${(event as CustomEvent).detail.events.length} children`,
        ),
      );
      button(target, 'Apply preset at once', () =>
        chart.updateState({
          hidden: ['Costs'],
          orientation: 'horizontal',
          table: true,
        }),
      );
      button(target, 'Apply step by step', async () => {
        await chart.updateState({ hidden: [] });
        await chart.updateState({ orientation: 'vertical' });
        await chart.updateState({ table: false });
      });
    },
  },
});
