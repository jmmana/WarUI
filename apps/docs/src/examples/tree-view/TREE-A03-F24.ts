import { check, choice } from '../../lib/element-example.js';
import {
  createExpandExample,
  getNumberedItems,
} from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F24',
  title: 'A long tree',
  description: 'Rows are virtual, so a very long tree stays quick.',
  expectedBehavior:
    'Opening and closing stay quick and the view keeps its place; the times shown are local.',
  script: 'tree.virtual = true;',
  items: () => getNumberedItems([10, 10, 9]),
  controls: [
    choice('count', 'Nodes', '1k', ['1k', '10k', '100k']),
    check('virtual', 'Virtualize', true),
  ],
  properties: (values) => ({
    virtual: values.virtual === true,
    items: getNumberedItems(
      values.count === '100k'
        ? [100, 10, 99]
        : values.count === '10k'
          ? [100, 10, 9]
          : [10, 10, 9],
    ),
  }),
  actions: () => {
    const time = async (
      tree: HTMLElement & { updateComplete: Promise<unknown> },
      run: () => void,
    ) => {
      const start = performance.now();
      run();
      await tree.updateComplete;
      tree.title = `${(performance.now() - start).toFixed(0)} ms`;
    };
    return {
      'Expand all': (tree) => void time(tree, () => tree.expandAll()),
      'Collapse all': (tree) => void time(tree, () => tree.collapseAll()),
      'Show time': (tree) => tree.title,
    };
  },
});
