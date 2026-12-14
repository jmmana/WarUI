import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F14',
  'Back button and swipe-to-dismiss integration',
  'close-on-back lets the browser Back action close the panel.',
  [['close-on-back', true]],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
        },
      ],
      [
        'Close',
        (f) => {
          f.hide();
        },
      ],
    ],
  },
);
