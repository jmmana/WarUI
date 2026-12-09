import { barChartExample, mixed, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F15',
  title: 'Built-in Bar Shape Registry',
  description: 'Built-in bar shapes.',
  expectedBehavior: 'Switch between rect, chamfer and triangle.',
  code: "  data: mixed, barShape: 'chamfer',\n  setup: (chart, target) => {\n    for (const shape of ['rect', 'chamfer', 'triangle']) button(target, shape, () => (chart.barShape = shape));\n  },",
  props: {
    data: mixed,
    barShape: 'chamfer',
    setup: (chart, target) => {
      for (const shape of ['rect', 'chamfer', 'triangle'])
        button(target, shape, () => (chart.barShape = shape));
    },
  },
});
