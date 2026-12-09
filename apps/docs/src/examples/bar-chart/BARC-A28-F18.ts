import {
  barChartExample,
  button,
  generateBarData,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F18',
  title: 'Seeded sample data generators',
  description: 'Seeded sample data.',
  expectedBehavior:
    'The same seed repeats the chart; another seed gives new stable data.',
  code: "  data: generateBarData({ seed: 7 }), categoryKey: 'category', valueKey: 'value',\n  setup: (chart, target) => {\n    for (const seed of [7, 8]) button(target, `Seed ${seed}`, () => (chart.data = generateBarData({ seed })));\n  },",
  props: {
    data: generateBarData({ seed: 7 }),
    categoryKey: 'category',
    valueKey: 'value',
    setup: (chart, target) => {
      for (const seed of [7, 8])
        button(
          target,
          `Seed ${seed}`,
          () => (chart.data = generateBarData({ seed })),
        );
    },
  },
});
