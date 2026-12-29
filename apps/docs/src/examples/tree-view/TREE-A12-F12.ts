import {
  createChoice,
  createEditExample,
} from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F12',
  title: 'Unique among siblings',
  description: 'No two nodes of one folder may share a name.',
  expectedBehavior:
    'Rename main.ts to app.component.ts: the duplicate is named.',
  script: 'tree.editRules = { uniqueAmongSiblings: true };',
  controls: [
    createChoice('compare', 'Compare', [
      'case-insensitive',
      'exact',
      'locale-insensitive',
    ]),
  ],
  properties: (values) => ({
    editRules: {
      uniqueAmongSiblings: true,
      uniqueCompare: values.compare as 'exact',
    },
  }),
});
