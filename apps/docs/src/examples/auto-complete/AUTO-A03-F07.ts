import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F07',
  'Query Whitespace and Normalisation Rules',
  'Extra spaces in the typed text are collapsed: "new   york" finds New York.',
  [['collapse-whitespace', true]],
  { options: ['New York', 'New Orleans', 'Newark'] },
);
