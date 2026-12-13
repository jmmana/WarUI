import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F27',
  'Native form integration for multiple values',
  'name country submits one entry per value; reset restores the start.',
  [
    ['multiple', true],
    ['name', 'country'],
  ],
  {
    form: true,
    actions: [['Read selection', (f) => ({ selection: f.selection })]],
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany'];
    },
  },
);
