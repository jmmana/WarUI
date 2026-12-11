import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F12',
  'Async validators with debounce and cancellation',
  'asyncValidators are debounced and aborted by a newer edit.',
  [['async-debounce', '400']],
  {
    actions: [['Errors', (f) => f.errors]],
    setup: (f) => {
      f.options = countries;
      f.asyncValidators = [
        async (v, c) => {
          await new Promise((r) => setTimeout(r, 300));
          return c.text === 'Japan' ? 'Already taken' : null;
        },
      ];
    },
  },
);
