import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { multiSelectRemove } from '@warlockcode/warui';

export default warMultiSelectExample(
  'MULT-A01-F21',
  'Locked Values',
  'A locked value cannot be removed.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    actions: [
      [
        'Remove locked',
        (f) => {
          return {
            value: multiSelectRemove(f.value as string[], 'Germany', {
              isLocked: (v) => v === 'Germany',
            }),
          };
        },
      ],
    ],
  },
);
