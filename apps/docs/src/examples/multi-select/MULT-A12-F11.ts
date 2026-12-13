import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F11',
  'Delete/Backspace on a focused tag with focus management',
  'Delete removes the focused tag and moves focus to the next tag, the previous one, or the input.',
  [],
  {
    setup: (f) => {
      f.value = ['Austria', 'Belgium', 'Brazil'];
    },
    actions: [
      ['Left', (f) => pressKey(f, 'ArrowLeft')],
      ['Delete', (f) => pressKey(f, 'Delete')],
    ],
  },
);
