import { check } from '../../lib/element-example.js';
import {
  createExpandExample,
  getNumberedItems,
} from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F07',
  title: 'Expand all and collapse all',
  description:
    'One change opens or closes every branch, or those under a node.',
  expectedBehavior:
    'Each button makes one change event and the tree says what happened.',
  script: 'tree.showExpandAllButtons = true;\n  tree.expandAll();',
  items: () => getNumberedItems([4, 4, 4, 3]),
  controls: [
    {
      name: 'root',
      label: 'rootKey (empty: whole tree)',
      type: 'text',
      default: '',
    },
    check('unloaded', 'includeUnloaded'),
  ],
  properties: () => ({ showExpandAllButtons: true }),
  actions: ({ root, unloaded }) => {
    const options = {
      ...(root ? { rootKey: String(root) } : {}),
      includeUnloaded: unloaded === true,
    };
    return {
      'Expand all': (tree) => tree.expandAll(options),
      'Collapse all': (tree) => tree.collapseAll(options),
    };
  },
});
