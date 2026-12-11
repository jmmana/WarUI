import { msShift } from '@warlockcode/warui';
import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F10',
  'Shift to stay within the viewport or a boundary',
  'The msShift helper clamps the panel inside a boundary.',
  [],
  {
    setup: (f) => {
      f.widthMode = 'match';
    },
    actions: [['Shift', () => ({ left: msShift(900, 300, 0, 1000) })]],
  },
);
