import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F13',
  'Bulk paste splitting with quotes and CSV',
  'tokenize() respects quotes and newlines; max-paste-entries caps the batch.',
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  ['max-paste-entries', '50'],
  {
    actions: [['Paste CSV', (f) => f.tokenize('one,"two, three"\nfour')]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
