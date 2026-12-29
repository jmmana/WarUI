import {
  createChoice,
  createEditExample,
} from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F07',
  title: 'Read-only nodes',
  description: 'System nodes refuse to be renamed and say why.',
  expectedBehavior:
    'F2 on package-lock.json does nothing but report the reason.',
  script:
    "tree.isNodeEditable = (item) => (item.system ? { editable: false, reason: 'System file' } : true);",
  controls: [
    createChoice('indicator', 'Indicator', ['icon', 'dimmed', 'none']),
  ],
  properties: (values) => ({
    readOnlyIndicator: values.indicator as 'icon' | 'dimmed' | 'none',
    isNodeEditable: (item) =>
      item.system ? { editable: false, reason: 'System file' } : true,
  }),
});
