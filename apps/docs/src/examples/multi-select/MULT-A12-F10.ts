import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F10',
  'Left/Right Arrow navigation between tags',
  'Left Arrow at the start of the input moves focus into the tags; Right Arrow on the last tag returns to the input.',
  [],
  {
    setup: (f) => {
      f.value = ['Austria', 'Belgium', 'Brazil'];
    },
    actions: [
      ['Left', (f) => pressKey(f, 'ArrowLeft')],
      ['Right', (f) => pressKey(f, 'ArrowRight')],
    ],
  },
);
