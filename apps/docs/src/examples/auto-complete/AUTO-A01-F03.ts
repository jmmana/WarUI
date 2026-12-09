import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { innerInput } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F03',
  'Input text separated from committed value',
  'Typing without choosing an option changes the text only; the committed value stays until an option is picked.',
  [['value', 'Germany']],
  {
    actions: [
      [
        'Read text and value',
        (f) => ({ text: innerInput(f)?.value, value: f.value }),
      ],
    ],
  },
);
