import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { people } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F13',
  'State accessors and setters',
  'The read-only accessors selectedValue, inputValue and selectedOption expose the current state.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['value', 'alan'],
  ],
  {
    options: people,
    actions: [
      [
        'Read state',
        (f) => ({
          selectedValue: f.selectedValue,
          inputValue: f.inputValue,
          selectedOption: f.selectedOption,
        }),
      ],
    ],
  },
);
