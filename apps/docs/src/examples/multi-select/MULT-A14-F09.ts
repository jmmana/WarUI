import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F09',
  'Keyboard navigation between tags and the input',
  'Left Arrow at the start of the input enters the tags; Right Arrow past the last tag returns to the input.',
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
