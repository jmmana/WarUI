import {
  createChoice,
  createEditExample,
} from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F10',
  title: 'Validation',
  description: 'An invalid name shows why and is not written.',
  expectedBehavior:
    'Type a slash: the message appears and Enter does nothing. Escape still cancels.',
  script:
    "tree.validate = (value) => (/[/\\\\]/.test(value) ? 'No slashes' : null);",
  controls: [createChoice('when', 'Validate on', ['change', 'commit'])],
  properties: (values) => ({
    validateOn: values.when as 'change' | 'commit',
    validate: (value) => (/[/\\]/.test(value) ? 'No slashes' : null),
  }),
});
