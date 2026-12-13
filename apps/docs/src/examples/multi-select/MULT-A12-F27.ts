import {
  warMultiSelectExample,
  pressKey,
  modInit,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F27',
  'Customizable key bindings map',
  'keyBindings maps action names to chords; Mod is Ctrl or Cmd by platform.',
  [],
  {
    setup: (f) => {
      f.options = ['Admin', 'Editor', 'Viewer'];
      f.keyBindings = {
        next: ['ArrowDown', 'Ctrl+N'],
        selectAll: ['Mod+Shift+A'],
      };
      f.show();
    },
    actions: [
      ['Ctrl+N', (f) => pressKey(f, 'n', { ctrlKey: true })],
      ['Mod+Shift+A', (f) => pressKey(f, 'a', modInit({ shiftKey: true }))],
    ],
  },
);
