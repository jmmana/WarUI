import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { multiSelectModeSwitch } from '@warlockcode/warui';

export default warMultiSelectExample(
  'MULT-A01-F22',
  'Controlled/Uncontrolled Switch Detection',
  'Switching from uncontrolled to controlled yields a dev warning.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    actions: [
      [
        'Check switch',
        (f) => {
          return multiSelectModeSwitch(false, f.value);
        },
      ],
    ],
  },
);
