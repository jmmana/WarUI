import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { bigList, ariaSnapshot } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A11-F18',
  'Accessible virtualization semantics',
  'Virtualized rows still report aria-setsize and aria-posinset for the whole list.',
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
