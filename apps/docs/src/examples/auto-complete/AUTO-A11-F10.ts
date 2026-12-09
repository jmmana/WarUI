import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { ariaSnapshot } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F10',
  'Live-Region Result Count Announcements',
  'Result counts are announced through a polite live region; type a letter and read it.',
  [],
  {
    actions: [
      ['Read live region', (f) => ({ status: ariaSnapshot(f).status })],
    ],
  },
);
