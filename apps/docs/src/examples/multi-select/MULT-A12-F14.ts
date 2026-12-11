import {
  warMultiSelectExample,
  pressKey,
  modInit,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F14',
  'Ctrl/Cmd+A select all and deselect all',
  'With the list open and no text typed, Mod+A selects every enabled option; pressing it again deselects them.',
  [],
  {
    setup: (f) => {
      f.options = ['Admin', 'Editor', 'Viewer', 'Guest'];
      f.show();
    },
    actions: [['Mod+A', (f) => pressKey(f, 'a', modInit())]],
  },
);
