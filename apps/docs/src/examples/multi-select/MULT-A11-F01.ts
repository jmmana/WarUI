import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A11-F01',
  'Virtualized option list with fixed item height',
  '100,000 options render as a small window of rows; scroll the list and watch the range in the log.',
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
    ],
  },
);
