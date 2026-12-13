import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { multiSelectApplyBeforeChange } from '@warlockcode/warui';

export default warMultiSelectExample(
  'MULT-A01-F19',
  'Veto Changes with onBeforeChange',
  'A veto callback returns the previous value.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    actions: [
      [
        'Try change',
        (f) => {
          return multiSelectApplyBeforeChange(
            f.value as string[],
            ['Germany'],
            'deselect',
            () => false,
          );
        },
      ],
    ],
  },
);
