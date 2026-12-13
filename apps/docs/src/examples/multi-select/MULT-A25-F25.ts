import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F25',
  'Touch and pointer interaction tests',
  'Pointer taps and scroll gestures are dispatched like real touch input.',
  [['touch-targets', true]],
  {
    setup: (f) => {
      f.options = Array.from({ length: 40 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
        },
      ],
      ['isTap 3px', (f) => ({ tap: f.isTap(3, 0) })],
      ['isTap 30px', (f) => ({ tap: f.isTap(30, 0) })],
    ],
  },
);
