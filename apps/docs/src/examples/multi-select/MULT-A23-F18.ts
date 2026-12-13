import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F18',
  'Tap vs. scroll gesture discrimination',
  'isTap treats movement under tap-slop as a tap.',
  [['tap-slop', '10']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      ['Move 3,4', (f) => ({ tap: f.isTap(3, 4) })],
      ['Move 20,0', (f) => ({ tap: f.isTap(20, 0) })],
    ],
  },
);
