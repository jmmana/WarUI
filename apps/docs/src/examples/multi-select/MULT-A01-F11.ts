import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { multiSelectMove } from '@warlockcode/warui';

export default warMultiSelectExample(
  'MULT-A01-F11',
  'User Reorderable Selection',
  'Moving a chip to the front yields a new ordered value.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    actions: [
      [
        'Move last to first',
        (f) => {
          return { value: multiSelectMove(f.value as string[], 1, 0) };
        },
      ],
    ],
  },
);
