import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people, ariaSnapshot } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A14-F14',
  'Disabled, read-only and non-removable states',
  'Disabled options carry aria-disabled; a read-only field shows chips without remove buttons.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['disabled-field', 'locked'],
  ],
  {
    options: people,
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
