import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F12',
  'Safe-area inset support',
  'respect-safe-area pads the panel by the device safe-area insets.',
  [['respect-safe-area', true]],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Toggle',
        (f) => {
          f.respectSafeArea = !f.respectSafeArea;
          return { on: f.respectSafeArea };
        },
      ],
    ],
  },
);
