import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { multiSelectAdd } from '@warlockcode/warui';

export default warMultiSelectExample(
  'MULT-A01-F06',
  'Custom Equality Function',
  'Adding a value equal under a custom comparison keeps the same array.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    actions: [
      [
        'Add duplicate',
        (f) => {
          const next = multiSelectAdd(
            f.value as string[],
            'germany',
            (a, b) => String(a).toLowerCase() === String(b).toLowerCase(),
          );
          return { same: next === f.value, next };
        },
      ],
    ],
  },
);
