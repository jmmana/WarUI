import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { multiSelectDedupe } from '@warlockcode/warui';

export default warMultiSelectExample(
  'MULT-A01-F23',
  'Immutable Value Contract',
  'Deduping an already unique array keeps the same reference.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    actions: [
      [
        'Check identity',
        (f) => {
          return { same: multiSelectDedupe(f.value as string[]) === f.value };
        },
      ],
    ],
  },
);
