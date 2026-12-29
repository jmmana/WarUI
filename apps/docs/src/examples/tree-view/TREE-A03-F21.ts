import { choice } from '../../lib/element-example.js';
import { createExpandExample } from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F21',
  title: 'Saved open nodes',
  description: 'The open nodes are written in the storage of the browser.',
  expectedBehavior:
    'After "Simulate reload" the tree opens as it was; another version starts fresh.',
  script: "tree.persistExpansion = { storageKey: 'docs-demo-tree' };",
  controls: [
    choice('storage', 'Storage', 'local', ['local', 'session']),
    {
      name: 'version',
      label: 'Version',
      type: 'number',
      default: 1,
      min: 1,
      max: 9,
    },
  ],
  properties: (values) => ({
    persistExpansion: {
      storageKey: 'docs-demo-tree',
      storage: values.storage as 'local' | 'session',
      version: Number(values.version),
    },
  }),
  actions: ({ storage }) => ({
    'Simulate reload': (tree) => {
      const next = tree.cloneNode(false) as typeof tree;
      next.items = tree.items;
      next.persistExpansion = tree.persistExpansion;
      tree.replaceWith(next);
    },
    'Clear persisted state': () => {
      (storage === 'session' ? sessionStorage : localStorage).removeItem(
        'docs-demo-tree',
      );
    },
    'Show storage': () =>
      (storage === 'session' ? sessionStorage : localStorage).getItem(
        'docs-demo-tree',
      ),
  }),
});
