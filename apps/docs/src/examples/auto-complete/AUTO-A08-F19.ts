import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F19',
  'Inline editing of created tokens',
  'editableTokens lets created tokens be edited with F2 or a double click.',
  [
    ['multiple', true],
    ['freeSolo', true],
    ['editableTokens', 'created'],
  ],
  {
    setup: (f) => {
      f.options = [];
      f.createItem('reasearch');
    },
  },
);
