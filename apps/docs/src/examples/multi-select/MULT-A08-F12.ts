import { msFlip } from '@warlockcode/warui';
import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F12',
  'Repositioning on scroll, resize and trigger growth',
  'Placement helpers recompute on any layout change; the element reopens from the same math.',
  [],
  {
    setup: (f) => {
      f.widthMode = 'match';
    },
    actions: [
      [
        'Flip',
        () => ({
          side: msFlip(
            { top: 400, bottom: 440, left: 0, right: 200 },
            300,
            600,
          ),
        }),
      ],
    ],
  },
);
