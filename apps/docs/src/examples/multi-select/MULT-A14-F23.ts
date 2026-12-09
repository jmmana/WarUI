import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { bigList, ariaSnapshot } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A14-F23',
  'Virtualized list position semantics',
  'Virtualized options report their position in the whole list through aria-posinset.',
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
