import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { ariaSnapshot } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F05',
  'aria-activedescendant Management',
  'Arrow keys move aria-activedescendant to the active option; the button reads it.',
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
