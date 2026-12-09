import { barChartExample, button, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F24',
  title: 'Large-dataset navigation: type-ahead and value search',
  description: 'Type to find a category; `>` and `<` jump to the extremes.',
  expectedBehavior:
    'Focus a bar and type "d2"; the buttons jump to the largest and smallest.',
  code: "  data: days, accessibility: { typeAhead: true },\n  setup: (chart, target) => {\n    button(target, 'Largest', () => chart.focusMax());\n    button(target, 'Smallest', () => chart.focusMin());\n  },",
  props: {
    data: days,
    accessibility: { typeAhead: true },
    setup: (chart, target) => {
      button(target, 'Largest', () => chart.focusMax());
      button(target, 'Smallest', () => chart.focusMin());
    },
  },
});
