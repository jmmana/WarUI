import {
  createChoice,
  createEditExample,
} from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F08',
  title: 'Where the focus goes',
  description: 'The focus returns to the renamed node.',
  expectedBehavior:
    'After Enter or Escape the node is focused; after a blur the focus stays where you clicked.',
  script: "tree.restoreFocus = 'node';",
  controls: [createChoice('restore', 'Restore focus', ['node', 'none'])],
  properties: (values) => ({ restoreFocus: values.restore as 'node' | 'none' }),
});
