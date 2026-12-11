import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F24',
  'Programmatic Completion API',
  'getCompletion, acceptCompletion, dismissCompletion and setInput from buttons.',
  [['autofill', 'ghost']],
  {
    actions: [
      ['setInput Ger', (f) => f.setInput('Ger')],
      ['getCompletion', (f) => f.getCompletion()],
      ['acceptCompletion', (f) => f.acceptCompletion()],
      ['dismissCompletion', (f) => f.dismissCompletion()],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
