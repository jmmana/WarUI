import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msFitCount } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A03-F10',
  'Overflow mode: responsive auto-fit',
  'The number of chips that fit the width is computed, leaving room for the +n chip.',
  [],
  {
    actions: [
      ['Fit in 120px', () => msFitCount([40, 50, 40, 60], 120, 4, 28)],
      ['Fit in 400px', () => msFitCount([40, 50, 40, 60], 400, 4, 28)],
    ],
  },
);
