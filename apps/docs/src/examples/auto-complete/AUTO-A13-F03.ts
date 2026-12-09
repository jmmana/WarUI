import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList, ariaSnapshot } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F03',
  'ARIA Set Size and Position Across Virtualized Options',
  'Virtualized options carry aria-setsize and aria-posinset so assistive technology knows the list length.',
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
