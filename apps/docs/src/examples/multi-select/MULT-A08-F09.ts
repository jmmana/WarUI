import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msFlip, msAlignOffset, msPortal } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A08-F09',
  'Flip collision handling',
  'The panel flips above the field when there is no room below.',
  [],
  {
    actions: [
      [
        'Room below',
        (f) => msFlip({ top: 100, bottom: 130, left: 0, right: 200 }, 200, 800),
      ],
      [
        'No room below',
        (f) => msFlip({ top: 600, bottom: 630, left: 0, right: 200 }, 200, 700),
      ],
      [
        'No room anywhere',
        (f) => msFlip({ top: 100, bottom: 130, left: 0, right: 200 }, 900, 400),
      ],
    ],
  },
);
