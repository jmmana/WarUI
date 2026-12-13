import { msAlignOffset } from '@warlockcode/warui';
import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F26',
  'RTL-aware placement and layout',
  'msAlignOffset mirrors start and end placement in right-to-left documents.',
  [],
  {
    setup: (f) => {
      f.dir = 'rtl';
    },
    actions: [
      [
        'Offset',
        () => ({
          rtl: msAlignOffset(
            { top: 0, bottom: 0, left: 100, right: 300 },
            150,
            'start',
            'rtl',
          ),
        }),
      ],
    ],
  },
);
