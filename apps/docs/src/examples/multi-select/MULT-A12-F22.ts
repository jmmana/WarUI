import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F22',
  'RTL keyboard mirroring',
  'In a right-to-left layout Left and Right Arrow between tags follow the visual order; Up and Down stay the same.',
  [['dir', 'rtl']],
  {
    setup: (f) => {
      f.value = ['Austria', 'Belgium', 'Brazil'];
    },
    actions: [
      ['Right (toward start)', (f) => pressKey(f, 'ArrowRight')],
      ['Left (toward end)', (f) => pressKey(f, 'ArrowLeft')],
    ],
  },
);
