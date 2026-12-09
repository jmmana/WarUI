import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { ariaSnapshot } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A04-F23',
  'Screen reader result announcements',
  'A live region announces the result count; the button shows its text after typing.',
  [],
  {
    actions: [
      ['Read live region', (f) => ({ status: ariaSnapshot(f).status })],
    ],
  },
);
