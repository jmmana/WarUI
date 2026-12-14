import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msFlip, msAlignOffset, msPortal } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A08-F08',
  'Preferred placement and alignment',
  'The panel aligns to the start or end edge of the field, mirrored in right-to-left.',
  [],
  {
    actions: [
      ['Start', (f) => msAlignOffset(f.getBoundingClientRect(), 300, 'start')],
      ['End', (f) => msAlignOffset(f.getBoundingClientRect(), 300, 'end')],
      [
        'End in RTL',
        (f) => msAlignOffset(f.getBoundingClientRect(), 300, 'end', 'rtl'),
      ],
    ],
  },
);
