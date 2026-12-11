import { selectShortcutReference } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A12-F28',
  'Keyboard shortcut reference overlay',
  'Lists effective bindings including custom ones.',
  {
    attributes: [['label', 'Keyboard shortcut reference overlay']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectShortcutReference(
          { 'Shift+Arrow': 'Select range' },
          { '?': 'Open help' },
        ),
      ),
  },
);
