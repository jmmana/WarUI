import { multiSelectEventChord } from '@warlockcode/warui';
import {
  warMultiSelectExample,
  pressKey,
  modInit,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F18',
  'Platform modifier mapping (Ctrl vs Cmd)',
  'Mod means Cmd on Apple platforms and Ctrl elsewhere; the same chord works on both.',
  [],
  {
    setup: (f) => {
      f.options = ['Admin', 'Editor', 'Viewer'];
      f.show();
    },
    actions: [
      [
        'Mod+A',
        async (f) => ({
          chord: multiSelectEventChord(
            { key: 'a', ...modInit() },
            'metaKey' in modInit(),
          ),
          ...(await pressKey(f, 'a', modInit())),
        }),
      ],
    ],
  },
);
