import {
  warMultiSelectExample,
  pressKey,
  modInit,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F07',
  'Selection keys: toggle, range and select-all',
  'Enter or Space toggles, Shift+Arrow extends a range, Mod+A selects all.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.show();
    },
    actions: [
      ['Down', (f) => pressKey(f, 'ArrowDown')],
      ['Enter', (f) => pressKey(f, 'Enter')],
      ['Shift+Down', (f) => pressKey(f, 'ArrowDown', { shiftKey: true })],
      ['Mod+A', (f) => pressKey(f, 'a', modInit())],
    ],
  },
);
