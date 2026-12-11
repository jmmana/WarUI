import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F16',
  'Paste multiple values at once',
  'Paste a comma separated list; each part becomes a tag.',
  [
    ['multiple', true],
    ['allow-custom', true],
    ['paste-split', true],
  ],
  {
    actions: [
      [
        'Paste a,b',
        (f) => {
          const i = f.shadowRoot?.querySelector('input');
          if (i) {
            i.value = 'Chile,Peru,';
            i.dispatchEvent(new Event('input', { bubbles: true }));
          }
          return 'pasted';
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany'];
    },
  },
);
