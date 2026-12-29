import { createEditExample } from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F09',
  title: 'Lifecycle events',
  description: 'Every step of an edit is an event; the start can be refused.',
  expectedBehavior:
    'The log shows start, value changes, commit or cancel and end. Documentation cannot be renamed.',
  script:
    "tree.addEventListener('war-edit-start', (event) => event.detail.nodeId === 'docs' && event.preventDefault());",
  actions: {
    'Refuse Documentation': (tree) =>
      tree.addEventListener('war-edit-start', (event) => {
        const { detail } = event as CustomEvent<{ nodeId: string }>;
        if (detail.nodeId === 'docs') event.preventDefault();
      }),
  },
});
