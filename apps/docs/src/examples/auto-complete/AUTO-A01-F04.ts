import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F04',
  'Controlled input text',
  'The text is set from outside (a restored query) without committing a value.',
  [['input-value', 'Ger']],
  {
    options: countries,
    actions: [
      ['Read text', (f) => ({ text: f.inputValue, value: f.selectedValue })],
    ],
  },
);
