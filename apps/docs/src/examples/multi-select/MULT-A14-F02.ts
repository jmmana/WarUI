import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { ariaSnapshot } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A14-F02',
  'Multiselectable listbox and option selection state',
  'The listbox is multiselectable and each option reports aria-selected.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan'];
    },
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
