import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F20',
  'Adornments in Multiple-Selection Mode',
  'Prefix, chips, clear-all and toggle share one row.',
  [
    ['multiple', true],
    ['clearable', true],
    ['show-toggle', true],
    ['prefix-text', 'To:'],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany', 'Japan'];
    },
  },
);
