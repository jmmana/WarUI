import {
  createChoice,
  createEditExample,
} from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F15',
  title: 'Invalid commits',
  description: 'Keep editing, go back, or accept and flag.',
  expectedBehavior: 'Names under three characters follow the choice.',
  script: "tree.invalidCommitAction = 'allow-flagged';",
  controls: [
    createChoice('policy', 'Invalid commit', [
      'block',
      'revert',
      'allow-flagged',
    ]),
  ],
  properties: (values) => ({
    editRules: { minLength: 3 },
    invalidCommitAction: values.policy as 'block' | 'revert' | 'allow-flagged',
  }),
});
