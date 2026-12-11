import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F05',
  'Default input text independent of value',
  'default-input-value seeds the text box while nothing is selected.',
  [['default-input-value', 'Ger']],
  {
    options: countries,
    actions: [
      ['Read', (f) => ({ text: f.inputValue, value: f.selectedValue })],
    ],
  },
);
