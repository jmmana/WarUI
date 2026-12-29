import { createEditExample } from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F21',
  title: 'Create and rename',
  description: 'New node, named at once; Escape removes it.',
  expectedBehavior: 'New folder inserts under src and opens the editor.',
  script: "await tree.addNode('src', {}, { edit: true });",
  properties: () => ({ newNodeDefaultLabel: 'New folder' }),
  actions: {
    'New folder': (tree) => tree.addNode('src', {}, { edit: true }),
  },
});
