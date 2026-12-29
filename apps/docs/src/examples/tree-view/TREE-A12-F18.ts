import { createEditExample } from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F18',
  title: 'Display and edit values',
  description: 'The label is decorated; only the name is edited.',
  expectedBehavior:
    'Labels end with their size; F2 edits the name, written in lower case.',
  script:
    'tree.labelFormatter = (item) => `${item.label} (${item.label.length})`;',
  properties: () => ({
    labelFormatter: (item) => `${item.label} (${String(item.label).length})`,
    editValueParser: (text) => text.toLowerCase(),
  }),
});
