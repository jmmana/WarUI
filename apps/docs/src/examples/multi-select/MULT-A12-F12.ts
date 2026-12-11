import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F12',
  'Shift+Arrow range selection in the listbox',
  'Shift+Down and Shift+Up extend a contiguous range, setting each option reached to the anchor state.',
  [],
  {
    setup: (f) => {
      f.options = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
      f.show();
    },
    actions: [
      ['Down', (f) => pressKey(f, 'ArrowDown')],
      ['Shift+Down', (f) => pressKey(f, 'ArrowDown', { shiftKey: true })],
      ['Shift+Up', (f) => pressKey(f, 'ArrowUp', { shiftKey: true })],
    ],
  },
);
