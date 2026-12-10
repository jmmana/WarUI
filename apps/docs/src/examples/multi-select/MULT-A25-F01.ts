import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msApplyTestIds } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A25-F01',
  'Stable Test IDs on Every Interactive Part',
  'Each interactive part gets a stable data-testid you can target in tests.',
  [],
  {
    actions: [
      [
        'Open and stamp',
        (f) => {
          f.show();
          return msApplyTestIds(f).slice(0, 6);
        },
      ],
    ],
  },
);
