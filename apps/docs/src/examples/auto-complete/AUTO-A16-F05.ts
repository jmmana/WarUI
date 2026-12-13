import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F05',
  'Size Scale',
  'field-size lg scales height and font together (sm, md, lg).',
  [['field-size', 'lg']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
