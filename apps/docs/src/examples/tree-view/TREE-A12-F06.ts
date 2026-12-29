import {
  createChoice,
  createEditExample,
} from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F06',
  title: 'What is selected on open',
  description: 'All, the start, the end or the name without its extension.',
  expectedBehavior: 'F2 on app.component.ts selects what the choice says.',
  script: "tree.editSelection = 'basename';",
  controls: [
    createChoice('selection', 'Selection', ['basename', 'all', 'end', 'start']),
  ],
  properties: (values) => ({
    editSelection: values.selection as 'all' | 'end' | 'start' | 'basename',
  }),
});
