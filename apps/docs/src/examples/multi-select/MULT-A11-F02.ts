import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A11-F02',
  'Configurable overscan buffer',
  'overscan sets how many extra rows are rendered around the visible ones (20 here).',
  [
    ['virtual-scroll', true],
    ['overscan', '20'],
  ],
  {
    options: bigList,
    actions: [
      [
        'show()',
        (f) => {
          f.show();
        },
      ],
    ],
  },
);
