import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F24',
  'RTL and bidirectional keyboard behaviour',
  'In RTL the horizontal keys between tags mirror, while Up and Down in the list stay the same.',
  [['dir', 'rtl']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana'];
      f.value = ['Apple', 'Banana'];
    },
    actions: [
      ['Right (toward start)', (f) => pressKey(f, 'ArrowRight')],
      ['Down', (f) => pressKey(f, 'ArrowDown')],
    ],
  },
);
