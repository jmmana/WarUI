import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A24-F19',
  'Rich-content paste reduced to plain text',
  'Only text/plain is read; markup from the clipboard never reaches the field.',
  [['max-query-length', '40']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
