import {
  keyState,
  warMultiSelectExample,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F14',
  'Panel header slot',
  'The header slot renders content above the list.',
  [],
  {
    setup: (f) => {
      f.show();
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
