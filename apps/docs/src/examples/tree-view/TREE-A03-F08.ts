import { choice } from '../../lib/element-example.js';
import {
  createExpandExample,
  getNumberedItems,
} from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F08',
  title: 'Open to a depth',
  description: 'Levels above the depth open; deeper ones close or stay.',
  expectedBehavior:
    'Depth 0 closes everything; a larger depth shows one more level each time.',
  script: 'tree.defaultExpandDepth = 1;\n  tree.expandToDepth(2);',
  items: () => getNumberedItems([2, 2, 2, 2, 2]),
  controls: [
    {
      name: 'depth',
      label: 'Depth',
      type: 'number',
      default: 1,
      min: 0,
      max: 5,
    },
    choice('mode', 'Mode', 'exact', ['exact', 'additive']),
    {
      name: 'root',
      label: 'rootKey (empty: whole tree)',
      type: 'text',
      default: '',
    },
  ],
  properties: (values) => ({ defaultExpandDepth: Number(values.depth) }),
  actions: ({ depth, mode, root }) => ({
    'Apply depth': (tree) =>
      tree.expandToDepth(Number(depth), {
        mode: mode as 'exact' | 'additive',
        ...(root ? { rootKey: String(root) } : {}),
      }),
  }),
});
