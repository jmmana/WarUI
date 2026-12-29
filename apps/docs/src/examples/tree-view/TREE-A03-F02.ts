import { check, choice } from '../../lib/element-example.js';
import { createExpandExample } from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F02',
  title: 'Arrow of a node',
  description: 'The arrow opens and closes; leaves keep the same space.',
  expectedBehavior:
    'A click on an arrow turns the node once and selects nothing.',
  script: "tree.toggleSize = 'large';",
  controls: [
    check('showToggle', 'showToggle', true),
    {
      name: 'indent',
      label: 'indent',
      type: 'number',
      default: 20,
      min: 8,
      max: 40,
    },
    choice('toggleSize', 'toggleSize', 'medium', ['small', 'medium', 'large']),
  ],
  properties: (values) => ({
    showToggle: values.showToggle === true,
    indent: Number(values.indent),
    toggleSize: values.toggleSize as 'small' | 'medium' | 'large',
  }),
  setup: (tree, _values, report) => {
    tree.onToggleClick = (key) => report(`arrow of ${key}`);
  },
});
