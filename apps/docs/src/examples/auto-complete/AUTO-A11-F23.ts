import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList, ariaSnapshot } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F23',
  'Virtualized Lists with aria-setsize and aria-posinset',
  'Virtualized options still report aria-setsize and aria-posinset for the whole list.',
  [['virtual-scroll', true]],
  {
    options: bigList,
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
