import {
  warMultiSelectExample,
  pressKey,
  typeText,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F08',
  'Layered Escape behaviour',
  'Escape closes the list, then clears the filter text, then clears the selection.',
  [['escape-clears-selection', '']],
  {
    setup: (f) => {
      f.value = ['Austria', 'Belgium'];
      f.filterResetOn = ['never'];
    },
    actions: [
      ['Open and type "bra"', (f) => typeText(f, 'bra')],
      ['Escape', (f) => pressKey(f, 'Escape')],
    ],
  },
);
