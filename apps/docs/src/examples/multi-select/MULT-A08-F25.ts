import {
  keyState,
  warMultiSelectExample,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F25',
  'Inside modals, drawers and overflow containers',
  'Fixed positioning and the portal helper keep the panel out of clipped parents.',
  [],
  {
    setup: (f) => {
      f.positionStrategy = 'fixed';
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
          return { open: keyState(f).open };
        },
      ],
    ],
  },
);
