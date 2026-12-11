import {
  warMultiSelectExample,
  pressKey,
  typeText,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F16',
  'Type-ahead behaviour in filterable mode',
  'Typing narrows the list and moves the active option to the first match; auto-activate can be turned off.',
  [],
  {
    setup: (f) => {
      f.options = ['Brazil', 'Bolivia', 'Belgium', 'Canada'];
    },
    actions: [
      ['Type "b"', (f) => typeText(f, 'b')],
      ['Enter', (f) => pressKey(f, 'Enter')],
      [
        'Auto-activate off',
        (f) => {
          f.autoActivate = false;
          return typeText(f, 'bo');
        },
      ],
    ],
  },
);
