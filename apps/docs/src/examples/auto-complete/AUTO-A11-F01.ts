import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { ariaSnapshot } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F01',
  'ARIA 1.2 Combobox Role Structure',
  'The input is a combobox with a listbox popup; the button lists the ARIA attributes in use.',
  [],
  {
    actions: [
      [
        'show()',
        (f) => {
          f.show();
        },
      ],
      ['Inspect ARIA', (f) => ariaSnapshot(f)],
    ],
  },
);
