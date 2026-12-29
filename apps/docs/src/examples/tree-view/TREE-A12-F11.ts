import { createEditExample } from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F11',
  title: 'Built-in rules',
  description:
    'Rules and normalization without code, with a character counter.',
  expectedBehavior:
    'Spaces are trimmed; empty, too long or forbidden names are refused.',
  script:
    "tree.editRules = { required: true, maxLength: 20, forbiddenChars: '<>:' };",
  properties: () => ({
    editRules: { required: true, maxLength: 20, forbiddenChars: '<>:' },
    editNormalize: ['trim', 'collapse-spaces'],
  }),
});
