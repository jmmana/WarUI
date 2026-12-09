import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F13',
  title: 'Plugin Ordering, Priority and Dependencies',
  description: 'Priority and dependencies order the plugins.',
  expectedBehavior:
    'The base runs before the one that needs it, whatever the list order.',
  code: "  setup: (chart, target) => {\n    const order: string[] = [];\n    const log = note(target);\n    chart.plugins = [\n      { id: 'labels', dependencies: ['base'], draw: () => void order.push('labels') },\n      { id: 'late', priority: 10, draw: () => void order.push('late') },\n      { id: 'base', priority: 5, draw: () => void order.push('base') },\n    ];\n    button(target, 'Show order', () => log(order.slice(-3).join(' then ')));\n  },",
  props: {
    setup: (chart, target) => {
      const order: string[] = [];
      const log = note(target);
      chart.plugins = [
        {
          id: 'labels',
          dependencies: ['base'],
          draw: () => void order.push('labels'),
        },
        { id: 'late', priority: 10, draw: () => void order.push('late') },
        { id: 'base', priority: 5, draw: () => void order.push('base') },
      ];
      button(target, 'Show order', () => log(order.slice(-3).join(' then ')));
    },
  },
});
