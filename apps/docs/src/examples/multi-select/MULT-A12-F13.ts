import {
  warMultiSelectExample,
  pressKey,
  modInit,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F13',
  'Shift+Space and Ctrl/Cmd+Shift+Home/End range selection',
  'Shift+Space selects from the anchor to the active option; Mod+Shift+Home and Mod+Shift+End select to the ends.',
  [],
  {
    setup: (f) => {
      f.options = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
      f.show();
    },
    actions: [
      ['Shift+Space', (f) => pressKey(f, ' ', { shiftKey: true })],
      [
        'Down x3',
        async (f) => {
          await pressKey(f, 'ArrowDown');
          await pressKey(f, 'ArrowDown');
          return pressKey(f, 'ArrowDown');
        },
      ],
      [
        'Mod+Shift+Home',
        (f) => pressKey(f, 'Home', modInit({ shiftKey: true })),
      ],
      ['Mod+Shift+End', (f) => pressKey(f, 'End', modInit({ shiftKey: true }))],
    ],
  },
);
