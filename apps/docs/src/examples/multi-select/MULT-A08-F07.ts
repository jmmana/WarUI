import {
  keyState,
  warMultiSelectExample,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F07',
  'Width matching, auto width and width bounds',
  'widthMode sizes the panel to the trigger, its content or a fixed token width.',
  [],
  {
    setup: (f) => {
      f.widthMode = 'content';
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
