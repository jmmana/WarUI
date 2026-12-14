import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msBulk } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A07-F19',
  'Cancelable bulk lifecycle events',
  'A before-hook can cancel a bulk change before anything is touched.',
  [],
  {
    actions: [
      [
        'Allowed',
        (f) => msBulk(f, 'select', ['Japan'], { onBefore: () => true }),
      ],
      [
        'Cancelled',
        (f) => msBulk(f, 'select', ['Mexico'], { onBefore: () => false }),
      ],
    ],
  },
);
