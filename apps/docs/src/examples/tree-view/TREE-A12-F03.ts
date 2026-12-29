import { createEditExample } from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F03',
  title: 'Editing from code',
  description: 'Buttons that start, commit, cancel and query the edit.',
  expectedBehavior:
    'Start opens the editor on main.ts; Commit and Cancel end it.',
  script: "await tree.startEditing('main');",
  actions: {
    Start: (tree) => tree.startEditing('main'),
    Commit: (tree) => tree.stopEditing(),
    Cancel: (tree) => tree.stopEditing({ cancel: true }),
    Query: (tree) =>
      tree.ownerDocument.defaultView?.console.log(tree.getEditingNodeId()),
  },
});
