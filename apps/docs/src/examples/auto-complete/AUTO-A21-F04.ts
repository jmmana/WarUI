import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F04',
  'Highlight (active option) change event',
  'war-highlight-change fires as the active option moves by keyboard or hover.',
  [],
  {
    actions: [['Highlight Japan', (f) => f.setHighlight('Japan')]],
    setup: (f) => {
      f.options = ['One', 'Two'];
    },
  },
);
