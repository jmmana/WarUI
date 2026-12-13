import { selectDefaultKeymap, selectResolveKey } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F19',
  'Keyboard keymap middleware',
  'Override or extend keys per chord.',
  {
    attributes: [['label', 'Keyboard keymap middleware']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectResolveKey(
          selectDefaultKeymap,
          { 'Ctrl+a': 'selectAll' },
          { key: 'a', ctrlKey: true },
        ),
        selectResolveKey(
          selectDefaultKeymap,
          { Enter: 'toggle' },
          { key: 'Enter' },
        ),
      ]),
  },
);
