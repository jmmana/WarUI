import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { innerInput } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F08',
  'Blur behaviour for uncommitted text',
  'blur-behavior decides what happens to typed text when focus leaves: here "keep" leaves the text and the value apart.',
  [
    ['value', 'Germany'],
    ['blur-behavior', 'keep'],
  ],
  {
    actions: [
      [
        'Read text and value',
        (f) => ({ text: innerInput(f)?.value, value: f.value }),
      ],
    ],
  },
);
