import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { ariaSnapshot } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A05-F26',
  'Status Announcements for List States',
  'A visually hidden live region announces the result count; the button shows its text.',
  [],
  {
    actions: [
      [
        'show()',
        (f) => {
          f.show();
        },
      ],
      ['Read live region', (f) => ({ status: ariaSnapshot(f).status })],
    ],
  },
);
