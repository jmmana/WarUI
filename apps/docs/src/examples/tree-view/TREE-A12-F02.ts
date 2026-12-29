import {
  createChoice,
  createEditExample,
} from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F02',
  title: 'Double click to rename',
  description: 'A rule says whether a double click renames or opens a folder.',
  expectedBehavior:
    'With edit, a double click renames; with expand or edit-leaves-only folders open and close.',
  script: "tree.editTriggers = ['f2', 'dblclick'];",
  controls: [
    createChoice('action', 'Double click', [
      'edit',
      'expand',
      'edit-leaves-only',
    ]),
  ],
  properties: (values) => ({
    editTriggers: ['f2', 'dblclick'],
    doubleClickAction: values.action as 'edit' | 'expand' | 'edit-leaves-only',
  }),
});
