import {
  createChoice,
  createEditExample,
} from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F04',
  title: 'Commit and cancel',
  description: 'What leaving the editor and Tab do.',
  expectedBehavior:
    'Enter commits, Escape cancels; blur and Tab follow the choices. The log shows each reason.',
  script: "tree.blurAction = 'commit';",
  controls: [
    createChoice('blur', 'On blur', ['commit', 'cancel', 'keep-open']),
    createChoice('tab', 'On Tab', ['commit', 'commit-and-edit-next', 'none']),
  ],
  properties: (values) => ({
    blurAction: values.blur as 'commit' | 'cancel' | 'keep-open',
    tabAction: values.tab as 'commit' | 'commit-and-edit-next' | 'none',
  }),
});
