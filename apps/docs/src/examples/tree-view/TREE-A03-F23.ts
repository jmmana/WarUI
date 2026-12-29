import { choice } from '../../lib/element-example.js';
import {
  createExpandExample,
  getProjectItems,
} from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F23',
  title: 'New data keeps what was open',
  description: 'Open nodes are kept by their key when the data changes.',
  expectedBehavior:
    'A moved node stays open; a deleted one is pruned or kept as the policy says.',
  script: "tree.staleKeyPolicy = 'retain';",
  controls: [choice('policy', 'staleKeyPolicy', 'prune', ['prune', 'retain'])],
  properties: (values) => ({
    staleKeyPolicy: values.policy as 'prune' | 'retain',
    defaultExpandedKeys: ['src', 'src/components', 'docs'],
  }),
  actions: () => ({
    'Delete docs': (tree) => {
      tree.items = tree.items.filter((item) => item.id !== 'docs');
    },
    'Move components': (tree) => {
      const [src, docs, ...rest] = getProjectItems();
      const [components, ...files] = src!.children as { id: string }[];
      tree.items = [
        { ...src!, children: files },
        { ...docs!, children: [components!] },
        ...rest,
      ];
    },
    'Restore data': (tree) => {
      tree.items = getProjectItems();
    },
  }),
});
