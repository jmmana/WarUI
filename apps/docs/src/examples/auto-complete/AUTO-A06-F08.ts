import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A06-F08',
  'Computed grouping with a key function',
  'group-by can be a function: options are grouped by their first letter.',
  [],
  {
    setup: (f) => {
      f.groupBy = (item) => String(item)[0];
    },
  },
);
